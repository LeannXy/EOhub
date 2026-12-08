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

2. Set `DATABASE_URL` in your local `.env` file. Do not commit credentials.
3. Ensure the database schema is up to date, then generate the Prisma Client:

   ```bash
   npx prisma generate
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Useful commands

```bash
npm run lint
npm run build
npm run start
```

The production Docker image uses Next.js standalone output. Build and run it with Docker using the repository's `Dockerfile`.
