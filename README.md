# EOHub

EOHub is an event-planning platform for discovering event packages and vendors, managing bookings, and coordinating event services.

## Requirements

- Node.js 22 or later
- PostgreSQL

## Getting started

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Copy `.env.example` to `.env` and configure `DATABASE_URL`, `EMAIL_FROM`, and a random `AUTH_OTP_SECRET` of at least 32 characters in production. SMTP is preferred when `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` are configured; set `SMTP_PORT`/`SMTP_SECURE` for your mail provider. Resend remains available as an automatic fallback when `RESEND_API_KEY` is configured, or can be selected as primary with `OTP_EMAIL_PROVIDER="resend"`. Do not commit credentials. Verify the sender address with your email provider.
3. Apply database migrations and generate the Prisma Client:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

New registrations are held as encrypted, expiring OTP challenges. The user account is created only after the email OTP is verified; resending a code reuses the pending registration.

## Useful commands

```bash
npm run lint
npm run build
npm run start
```

The production Docker image uses Next.js standalone output. Build and run it with Docker using the repository's `Dockerfile`.
