export function buildOtpVerificationUrl(
  challengeId: string,
  emailMasked: string,
  next?: string | null,
  deliveryFailed = false,
): string {
  const params = new URLSearchParams({ challenge: challengeId, email: emailMasked });
  if (next?.startsWith('/') && !next.startsWith('//')) params.set('next', next);
  if (deliveryFailed) params.set('delivery', 'failed');
  return `/verify-otp?${params.toString()}`;
}
