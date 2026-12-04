# Progress Step — Ringkasan Singkat

Ringkasan tiap tahap dari `progress.md`.

1. **Definisi Role, Tipe & Validasi (`src/types/auth.ts`, `src/validations/auth.validation.ts`)**
   - 4 role terpisah: `USER`, `PARTNER`, `VENDOR`, `ADMIN`.
   - Login menerima `email` atau `nomor telepon` + `kata sandi` pada 3 portal (`user`, `partner`, `vendor_admin`).
   - Register (hanya `USER`, `PARTNER`, `VENDOR`): `username`, `email`, `nomor`, `kata sandi`, `konfirmasi kata sandi`; khusus `PARTNER`/`VENDOR` wajib mengisi **identitas bisnis**, **legalitas**, dan **dokumen**.

2. **Database PostgreSQL & Prisma (`prisma/schema.prisma`, `.env`, `prisma/seed.mjs`)**
   - Database `eohub_db` dengan user `devv` (sandi diisi sendiri di `.env`).
   - Relasi terstruktur: `users` (1-to-1) `business_profiles` (1-to-many) `business_documents`.

3. **Backend Auth & Repository (`src/server/`)**
   - `PrismaAuthRepository` terhubung ke PostgreSQL via `src/server/lib/prisma.ts`.
   - Password di-hash (`scrypt`), sesi menggunakan signed JWT (`HMAC-SHA256`) dalam cookie `HttpOnly`.

4. **API Auth & Route Guard (`src/app/api/auth/`, `src/proxy.ts`)**
   - `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout`, `GET /api/auth/me`.
   - `src/proxy.ts` memproteksi route per-role dan mengarahkan user yang sudah login.

5. **UI Login & Register Bertema EOHub (`src/components/auth/AuthShell.tsx`, `/login`, `/register`)**
   - `/login` dengan 3 form terpisah (`email`/`nomor` + `kata sandi`).
   - `/register` dengan tab `User` (1 tahap) serta `Partner` & `Vendor` (stepper 3 tahap: `1 Identitas Bisnis`, `2 Legalitas`, `3 Dokumen`).
   - File landing page (`src/app/page.tsx`) dan stub dashboard per-role dihapus agar tidak bentrok saat pull dari tim.

---

## Cara Setup & Mencoba

1. Isi sandi PostgreSQL user `devv` di `.env`:
   ```env
   DATABASE_URL="postgresql://devv:SANDI_KAMU@localhost:5432/eohub_db?schema=public"
   ```
2. Pastikan database `eohub_db` sudah dibuat di PostgreSQL, lalu push skema & seed akun demo:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
3. Jalankan server dev:
   ```bash
   npm run dev
   ```
4. Uji register di `http://localhost:3000/register` dan login (pakai email atau nomor) di `http://localhost:3000/login`.
