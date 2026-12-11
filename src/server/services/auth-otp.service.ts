import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from 'node:crypto';
import type { AuthOtpPurpose } from '@prisma/client';
import { createTransport } from 'nodemailer';
import { hashPassword } from '@/server/lib/password';
import { prisma } from '@/server/lib/prisma';
import { signSessionToken } from '@/server/lib/session-token';
import { authRepository } from '@/server/repositories/auth.repository';
import type { AuthUser, RegisterInput } from '@/types/auth';
import { ROLE_DEFAULT_REDIRECT } from '@/types/auth';

const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const SEND_WINDOW_MS = 60 * 60 * 1000;
const MAX_SENDS_PER_WINDOW = 5;
const MAX_VERIFY_ATTEMPTS = 5;
const EMAIL_TIMEOUT_MS = 8_000;

type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
};

let cachedSmtpTransporter: ReturnType<typeof createTransport> | null = null;
let cachedSmtpTransporterKey = '';

export class EmailOtpError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
    readonly code: string,
    readonly details: Record<string, string | number> = {},
  ) {
    super(message);
    this.name = 'EmailOtpError';
  }
}

export function isAuthOtpConfigured(): boolean {
  const otpSecret = process.env.AUTH_OTP_SECRET;
  return Boolean(
    (getSmtpConfig() !== null || isResendConfigured()) &&
      (process.env.NODE_ENV !== 'production' || (otpSecret && otpSecret.length >= 32)),
  );
}

function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

function getSmtpConfig(): SmtpConfig | null {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS, EMAIL_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !EMAIL_FROM) return null;

  const port = Number.parseInt(process.env.SMTP_PORT || '587', 10);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) return null;

  const secureValue = process.env.SMTP_SECURE?.toLowerCase();
  const secure = secureValue === 'true' || (secureValue !== 'false' && port === 465);

  return { host: SMTP_HOST, port, secure, user: SMTP_USER, pass: SMTP_PASS, from: EMAIL_FROM };
}

function getOtpSecret(): string {
  const otpSecret = process.env.AUTH_OTP_SECRET;
  if (process.env.NODE_ENV === 'production' && (!otpSecret || otpSecret.length < 32)) {
    throw new EmailOtpError(
      'Verifikasi email belum dikonfigurasi.',
      503,
      'OTP_EMAIL_NOT_CONFIGURED',
    );
  }
  const secret = otpSecret || process.env.AUTH_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV !== 'production') {
    return 'eohub-local-otp-secret-change-before-production';
  }
  throw new EmailOtpError(
    'Verifikasi email belum dikonfigurasi.',
    503,
    'OTP_EMAIL_NOT_CONFIGURED',
  );
}

function hashOtp(challengeId: string, code: string): Buffer {
  return createHmac('sha256', getOtpSecret()).update(`${challengeId}:${code}`).digest();
}

function registrationEncryptionKey(): Buffer {
  return createHash('sha256')
    .update('eohub:pending-registration:v1:')
    .update(getOtpSecret())
    .digest();
}

function encryptRegistration(input: RegisterInput): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', registrationEncryptionKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(input), 'utf8'),
    cipher.final(),
  ]);
  return [iv.toString('base64url'), cipher.getAuthTag().toString('base64url'), ciphertext.toString('base64url')].join('.');
}

function decryptRegistration(payload: string): RegisterInput {
  try {
    const [ivValue, tagValue, ciphertextValue] = payload.split('.');
    if (!ivValue || !tagValue || !ciphertextValue) throw new Error('Invalid encrypted registration');
    const decipher = createDecipheriv(
      'aes-256-gcm',
      registrationEncryptionKey(),
      Buffer.from(ivValue, 'base64url'),
    );
    decipher.setAuthTag(Buffer.from(tagValue, 'base64url'));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(ciphertextValue, 'base64url')),
      decipher.final(),
    ]).toString('utf8');
    return JSON.parse(plaintext) as RegisterInput;
  } catch {
    throw new EmailOtpError(
      'Data pendaftaran tidak dapat diverifikasi. Silakan mulai ulang pendaftaran.',
      400,
      'OTP_REGISTRATION_DATA_INVALID',
    );
  }
}

function maskEmail(email: string): string {
  const [local = '', domain = ''] = email.split('@');
  const safeLocal = local.length <= 1 ? '*' : `${local.slice(0, 1)}***`;
  return `${safeLocal}@${domain}`;
}

async function sendOtpEmail(email: string, code: string, purpose: AuthOtpPurpose) {
  const smtp = getSmtpConfig();
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const resendConfigured = Boolean(apiKey && from);
  if (!smtp && !resendConfigured) {
    throw new EmailOtpError(
      'Pengiriman email OTP belum dikonfigurasi.',
      503,
      'OTP_EMAIL_NOT_CONFIGURED',
    );
  }

  const action = purpose === 'LOGIN' ? 'masuk ke akun EOHub' : 'menyelesaikan pendaftaran EOHub';
  const text = `Kode OTP EOHub Anda: ${code}. Gunakan kode ini untuk ${action}. Kode berlaku selama 5 menit. Jika Anda tidak meminta kode ini, abaikan email ini.`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#101d37"><h2>Kode OTP EOHub</h2><p>Gunakan kode berikut untuk ${action}:</p><p style="font-size:30px;font-weight:700;letter-spacing:8px">${code}</p><p>Kode berlaku selama 5 menit. Jangan bagikan kode ini kepada siapa pun.</p><p>Jika Anda tidak meminta kode ini, abaikan email ini.</p></div>`;
  const resendSender = async () => {
    if (!apiKey || !from) throw new Error('Resend is not configured');
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [email], subject: 'Kode OTP EOHub', text, html }),
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error('Resend delivery failed');
  };
  const smtpSender = async () => {
    if (!smtp) throw new Error('SMTP is not configured');

    const transporterKey = `${smtp.host}:${smtp.port}:${smtp.secure}:${smtp.user}:${smtp.pass}`;
    if (!cachedSmtpTransporter || cachedSmtpTransporterKey !== transporterKey) {
      cachedSmtpTransporter = createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.secure,
        auth: { user: smtp.user, pass: smtp.pass },
        connectionTimeout: EMAIL_TIMEOUT_MS,
        greetingTimeout: EMAIL_TIMEOUT_MS,
        socketTimeout: EMAIL_TIMEOUT_MS,
      });
      cachedSmtpTransporterKey = transporterKey;
    }

    await cachedSmtpTransporter.sendMail({ from: smtp.from, to: email, subject: 'Kode OTP EOHub', text, html });
  };

  const preferred = process.env.OTP_EMAIL_PROVIDER?.toLowerCase();
  const providers: Array<() => Promise<void>> = [];
  if (preferred === 'resend') {
    if (resendConfigured) providers.push(resendSender);
    if (smtp) providers.push(smtpSender);
  } else {
    if (smtp) providers.push(smtpSender);
    if (resendConfigured) providers.push(resendSender);
  }

  for (const send of providers) {
    try {
      await send();
      return;
    } catch {
      // Try the configured secondary provider without exposing provider details.
    }
  }

  throw new Error('All configured email providers failed');
}

function rateLimitError(challengeId: string, email: string, retryAfterSeconds: number) {
  return new EmailOtpError(
    `Tunggu ${retryAfterSeconds} detik sebelum meminta kode OTP lagi.`,
    429,
    'OTP_RATE_LIMITED',
    { challengeId, emailMasked: maskEmail(email), retryAfterSeconds },
  );
}

type OtpIssueInput = {
  userId?: string;
  challengeId?: string;
  purpose: AuthOtpPurpose;
  email: string;
  encryptedPayload?: string | null;
};

async function issueOtp(input: OtpIssueInput): Promise<{ challengeId: string; emailMasked: string }> {
  if (!isAuthOtpConfigured()) {
    throw new EmailOtpError(
      'Verifikasi email belum dikonfigurasi.',
      503,
      'OTP_EMAIL_NOT_CONFIGURED',
    );
  }

  const now = new Date();
  const previous = input.challengeId
    ? await prisma.authOtpChallenge.findUnique({ where: { id: input.challengeId } })
    : input.userId
      ? await prisma.authOtpChallenge.findUnique({ where: { userId: input.userId } })
      : await prisma.authOtpChallenge.findFirst({
          where: { email: input.email, purpose: 'REGISTER', consumedAt: null },
          orderBy: { createdAt: 'desc' },
        });
  const challengeId = previous?.id ?? randomUUID();

  if (previous) {
    if (previous.consumedAt) {
      throw new EmailOtpError('Sesi OTP tidak valid atau sudah digunakan.', 400, 'OTP_INVALID');
    }
    const cooldownRemaining = RESEND_COOLDOWN_MS - (now.getTime() - previous.lastSentAt.getTime());
    if (cooldownRemaining > 0) {
      throw rateLimitError(challengeId, input.email, Math.ceil(cooldownRemaining / 1000));
    }
  }

  const withinWindow = Boolean(
    previous && now.getTime() - previous.windowStartedAt.getTime() < SEND_WINDOW_MS,
  );
  if (withinWindow && previous!.sendCount >= MAX_SENDS_PER_WINDOW) {
    const windowRemaining = SEND_WINDOW_MS - (now.getTime() - previous!.windowStartedAt.getTime());
    throw rateLimitError(challengeId, input.email, Math.ceil(windowRemaining / 1000));
  }

  const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
  const emailMasked = maskEmail(input.email);
  const windowStartedAt = withinWindow ? previous!.windowStartedAt : now;
  const sendCount = withinWindow ? previous!.sendCount + 1 : 1;

  await prisma.authOtpChallenge.upsert({
    where: { id: challengeId },
    create: {
      id: challengeId,
      userId: input.userId ?? null,
      email: input.email,
      purpose: input.purpose,
      codeHash: hashOtp(challengeId, code).toString('hex'),
      encryptedPayload: input.encryptedPayload ?? null,
      expiresAt: new Date(now.getTime() + OTP_TTL_MS),
      attempts: 0,
      sendCount,
      windowStartedAt,
      lastSentAt: now,
    },
    update: {
      id: challengeId,
      email: input.email,
      purpose: input.purpose,
      codeHash: hashOtp(challengeId, code).toString('hex'),
      encryptedPayload: input.encryptedPayload ?? previous?.encryptedPayload ?? null,
      expiresAt: new Date(now.getTime() + OTP_TTL_MS),
      attempts: 0,
      sendCount,
      windowStartedAt,
      lastSentAt: now,
      consumedAt: null,
    },
  });

  try {
    await sendOtpEmail(input.email, code, input.purpose);
  } catch {
    throw new EmailOtpError(
      'Kode belum berhasil dikirim. Coba kirim ulang sebentar lagi.',
      502,
      'OTP_DELIVERY_FAILED',
      { challengeId, emailMasked },
    );
  }

  return { challengeId, emailMasked };
}

export async function issueAuthOtp(
  userId: string,
  purpose: AuthOtpPurpose,
  email: string,
): Promise<{ challengeId: string; emailMasked: string }> {
  return issueOtp({ userId, purpose, email });
}

export async function issueRegistrationOtp(
  input: RegisterInput,
): Promise<{ challengeId: string; emailMasked: string }> {
  return issueOtp({
    email: input.email,
    purpose: 'REGISTER',
    encryptedPayload: encryptRegistration(input),
  });
}

export async function resendAuthOtp(
  challengeId: string,
): Promise<{ challengeId: string; emailMasked: string }> {
  const challenge = await prisma.authOtpChallenge.findUnique({
    where: { id: challengeId },
    select: { id: true, userId: true, email: true, purpose: true, encryptedPayload: true, consumedAt: true },
  });
  if (!challenge || challenge.consumedAt) {
    throw new EmailOtpError('Sesi OTP tidak valid atau sudah digunakan.', 400, 'OTP_INVALID');
  }

  let email = challenge.email;
  if (challenge.userId) {
    const user = await authRepository.findById(challenge.userId);
    if (!user) {
      throw new EmailOtpError('Sesi OTP tidak valid atau sudah digunakan.', 400, 'OTP_INVALID');
    }
    email = user.email;
  }

  return issueOtp({
    challengeId: challenge.id,
    userId: challenge.userId ?? undefined,
    purpose: challenge.purpose,
    email,
    encryptedPayload: challenge.encryptedPayload,
  });
}

export async function verifyAuthOtp(
  challengeId: string,
  code: string,
): Promise<{ user: AuthUser; token: string; redirectTo: string }> {
  const challenge = await prisma.authOtpChallenge.findUnique({ where: { id: challengeId } });
  const now = new Date();
  if (!challenge || challenge.consumedAt) {
    throw new EmailOtpError('Kode OTP tidak valid atau sudah digunakan.', 400, 'OTP_INVALID');
  }
  if (challenge.expiresAt <= now) {
    throw new EmailOtpError('Kode OTP sudah kedaluwarsa. Kirim kode baru.', 400, 'OTP_EXPIRED');
  }
  if (challenge.attempts >= MAX_VERIFY_ATTEMPTS) {
    throw new EmailOtpError('Batas percobaan terlampaui. Kirim kode baru.', 429, 'OTP_ATTEMPTS_EXCEEDED');
  }

  const suppliedHash = hashOtp(challengeId, code);
  const storedHash = Buffer.from(challenge.codeHash, 'hex');
  const isMatch = suppliedHash.length === storedHash.length && timingSafeEqual(suppliedHash, storedHash);

  if (!isMatch) {
    const update = await prisma.authOtpChallenge.updateMany({
      where: {
        id: challengeId,
        attempts: challenge.attempts,
        consumedAt: null,
        expiresAt: { gt: now },
      },
      data: { attempts: { increment: 1 } },
    });
    if (update.count === 1 && challenge.attempts + 1 >= MAX_VERIFY_ATTEMPTS) {
      throw new EmailOtpError('Batas percobaan terlampaui. Kirim kode baru.', 429, 'OTP_ATTEMPTS_EXCEEDED');
    }
    throw new EmailOtpError('Kode OTP salah. Coba lagi.', 400, 'OTP_INVALID');
  }

  let registration: RegisterInput | null = null;
  if (challenge.purpose === 'REGISTER') {
    if (!challenge.encryptedPayload) {
      throw new EmailOtpError('Data pendaftaran tidak ditemukan.', 400, 'OTP_REGISTRATION_DATA_INVALID');
    }
    registration = decryptRegistration(challenge.encryptedPayload);
  }
  const passwordHash = registration ? await hashPassword(registration.password) : null;

  const userRecord = await prisma.$transaction(async (transaction) => {
    const consumed = await transaction.authOtpChallenge.updateMany({
      where: {
        id: challengeId,
        codeHash: challenge.codeHash,
        attempts: challenge.attempts,
        consumedAt: null,
        expiresAt: { gt: now },
      },
      data: { consumedAt: now },
    });
    if (consumed.count !== 1) {
      throw new EmailOtpError('Kode OTP sudah tidak berlaku. Kirim kode baru.', 400, 'OTP_INVALID');
    }

    if (challenge.purpose === 'REGISTER') {
      if (!registration || !passwordHash) {
        throw new EmailOtpError('Data pendaftaran tidak ditemukan.', 400, 'OTP_REGISTRATION_DATA_INVALID');
      }
      const conflict = await authRepository.findConflict(
        { username: registration.username, email: registration.email, phone: registration.phone },
        undefined,
        transaction,
      );
      if (conflict) {
        const messages = {
          username: ['USERNAME_ALREADY_EXISTS', 'Username sudah digunakan.'],
          email: ['EMAIL_ALREADY_EXISTS', 'Email sudah terdaftar.'],
          phone: ['PHONE_ALREADY_EXISTS', 'Nomor telepon sudah terdaftar.'],
        } as const;
        const [errorCode, message] = messages[conflict];
        throw new EmailOtpError(message, 409, errorCode);
      }

      return authRepository.create({
        username: registration.username,
        email: registration.email,
        phone: registration.phone,
        role: registration.role,
        isActive: true,
        passwordHash,
        corporateOrganizationName: registration.corporateOrganizationName,
        businessProfile: registration.businessProfile,
      }, transaction);
    }

    if (!challenge.userId) {
      throw new EmailOtpError('Sesi OTP tidak valid atau sudah digunakan.', 400, 'OTP_INVALID');
    }
    return transaction.user.findUnique({
      where: { id: challenge.userId },
      include: { businessProfile: { select: { verificationStatus: true } } },
    });
  });

  if (!userRecord) {
    throw new EmailOtpError('Akun tidak ditemukan.', 400, 'OTP_INVALID');
  }

  const pendingBusiness =
    (userRecord.role === 'VENDOR' || userRecord.role === 'PARTNER') &&
    userRecord.businessProfile?.verificationStatus === 'PENDING';
  if (
    (userRecord.role === 'VENDOR' || userRecord.role === 'PARTNER') &&
    userRecord.businessProfile?.verificationStatus === 'REJECTED'
  ) {
    throw new EmailOtpError('Pendaftaran bisnis Anda belum disetujui.', 403, 'VERIFICATION_REJECTED');
  }
  if (!userRecord.isActive && !pendingBusiness) {
    throw new EmailOtpError('Akun tidak aktif.', 403, 'ACCOUNT_INACTIVE');
  }

  const user: AuthUser = {
    id: userRecord.id,
    username: userRecord.username,
    email: userRecord.email,
    phone: userRecord.phone,
    role: userRecord.role,
    isActive: userRecord.isActive,
  };
  const token = await signSessionToken(user);

  return { user, token, redirectTo: ROLE_DEFAULT_REDIRECT[user.role] };
}
