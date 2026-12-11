import { NextResponse } from 'next/server';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';
import { EmailOtpError, isAuthOtpConfigured } from '@/server/services/auth-otp.service';
import { AuthError, registerUser } from '@/server/services/auth.service';
import type { BusinessDocumentInput } from '@/types/auth';
import { validateRegisterInput } from '@/validations/auth.validation';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MIME_TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};

function getStorageConfig() {
  const { S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;
  if (!S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) return null;

  return {
    bucket: S3_BUCKET,
    client: new S3Client({
      endpoint: S3_ENDPOINT,
      region: process.env.S3_REGION || 'auto',
      forcePathStyle: true,
      credentials: {
        accessKeyId: S3_ACCESS_KEY_ID,
        secretAccessKey: S3_SECRET_ACCESS_KEY,
      },
    }),
  };
}

function safeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-120) || 'document';
}

async function matchesFileSignature(file: File, extension: string) {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (extension === '.pdf') return new TextDecoder().decode(bytes.slice(0, 5)) === '%PDF-';
  if (extension === '.jpg' || extension === '.jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (extension === '.png') {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  }
  return false;
}

async function removeUploadedFiles(
  client: S3Client,
  bucket: string,
  keys: string[],
) {
  await Promise.allSettled(
    keys.map((Key) => client.send(new DeleteObjectCommand({ Bucket: bucket, Key }))),
  );
}

export async function POST(request: Request) {
  const uploadedKeys: string[] = [];
  let storage: ReturnType<typeof getStorageConfig> = null;

  try {
    let body: unknown;
    let formData: FormData | null = null;
    if (request.headers.get('content-type')?.includes('multipart/form-data')) {
      formData = await request.formData();
      const payload = formData.get('payload');
      if (typeof payload !== 'string') {
        return NextResponse.json({ ok: false, error: 'Data registrasi tidak ditemukan.' }, { status: 400 });
      }
      try {
        body = JSON.parse(payload);
      } catch {
        return NextResponse.json({ ok: false, error: 'Data registrasi tidak valid.' }, { status: 400 });
      }
    } else {
      body = await request.json().catch(() => null);
    }

    const validation = validateRegisterInput(body);

    if (!validation.success || !validation.data) {
      return NextResponse.json(
        {
          ok: false,
          error: validation.error ?? 'Input tidak valid.',
          fieldErrors: validation.fieldErrors,
        },
        { status: 400 }
      );
    }

    if (!isAuthOtpConfigured()) {
      return NextResponse.json(
        { ok: false, code: 'OTP_EMAIL_NOT_CONFIGURED', error: 'Verifikasi email belum dikonfigurasi.' },
        { status: 503 },
      );
    }

    if (formData && validation.data?.businessProfile?.documents?.length) {
      const profile = validation.data.businessProfile;
      const documents = profile.documents ?? [];
      const pendingDocuments = documents.filter((document) => document.fileUrl.startsWith('pending:'));
      const uploadedFiles: Array<{ document: BusinessDocumentInput; file: File; mimeType: string }> = [];

      for (const document of pendingDocuments) {
        const file = formData.get(`document:${document.documentType}`);
        if (!(file instanceof File) || file.size === 0) {
          return NextResponse.json(
            {
              ok: false,
              error: `Berkas ${document.documentType} belum dipilih.`,
              fieldErrors: { [`document_${document.documentType}`]: 'Pilih berkas ini untuk melanjutkan.' },
            },
            { status: 400 },
          );
        }
        const extension = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`;
        const mimeType = MIME_TYPES[extension];
        if (
          !mimeType ||
          file.size > MAX_FILE_SIZE ||
          !(await matchesFileSignature(file, extension))
        ) {
          return NextResponse.json(
            {
              ok: false,
              error: 'Berkas tidak sesuai format atau ukuran.',
              fieldErrors: {
                [`document_${document.documentType}`]: 'Gunakan PDF/JPG/PNG yang valid, maksimal 10 MB.',
              },
            },
            { status: 400 },
          );
        }
        uploadedFiles.push({ document, file, mimeType });
      }

      const submittedFileKeys = [...formData.keys()].filter((key) => key.startsWith('document:'));
      if (submittedFileKeys.length !== uploadedFiles.length) {
        return NextResponse.json({ ok: false, error: 'Daftar berkas tidak sesuai.' }, { status: 400 });
      }

      if (uploadedFiles.length > 0) {
        storage = getStorageConfig();
        if (!storage) {
          return NextResponse.json(
            { ok: false, error: 'Penyimpanan dokumen belum dikonfigurasi. Hubungi administrator.' },
            { status: 503 },
          );
        }

        for (const { document, file, mimeType } of uploadedFiles) {
          const key = `registration/${randomUUID()}-${safeFileName(file.name)}`;
          await storage.client.send(
            new PutObjectCommand({
              Bucket: storage.bucket,
              Key: key,
              Body: Buffer.from(await file.arrayBuffer()),
              ContentType: mimeType,
              Metadata: { 'document-type': document.documentType.toLowerCase() },
            }),
          );
          uploadedKeys.push(key);
          document.fileName = safeFileName(file.name);
          document.fileUrl = `s3://${storage.bucket}/${key}`;
        }
      }
    }

    if (
      !formData &&
      validation.data?.businessProfile?.documents?.some((document) =>
        document.fileUrl.startsWith('pending:')
      )
    ) {
      return NextResponse.json(
        { ok: false, error: 'Dokumen harus dikirim melalui form unggahan.' },
        { status: 400 },
      );
    }

    const result = await registerUser(validation.data);

    return NextResponse.json(
      { ok: true, requiresOtp: true, ...result },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof EmailOtpError) {
      return NextResponse.json(
        { ok: false, code: error.code, error: error.message, ...error.details },
        { status: error.statusCode },
      );
    }
    if (storage && uploadedKeys.length > 0) {
      await removeUploadedFiles(storage.client, storage.bucket, uploadedKeys);
    }
    if (error instanceof AuthError) {
      const fieldByCode: Record<string, string> = {
        USERNAME_ALREADY_EXISTS: 'username',
        EMAIL_ALREADY_EXISTS: 'email',
        PHONE_ALREADY_EXISTS: 'phone',
      };
      const field = fieldByCode[error.code];
      return NextResponse.json(
        {
          ok: false,
          code: error.code,
          error: error.message,
          ...(field ? { fieldErrors: { [field]: error.message } } : {}),
        },
        { status: error.statusCode }
      );
    }

    if (storage && uploadedKeys.length > 0) {
      console.error('Failed to store registration documents in S3-compatible storage.');
    }
    return NextResponse.json(
      { ok: false, error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
