# Progress Log — Sistem Login, Register & Database PostgreSQL

Tanggal: 2026-12-05  
Fokus: Sistem autentikasi 4 role terpisah (`USER`, `PARTNER`, `VENDOR`, `ADMIN`), 3 form login, form register lengkap (User vs Partner/Vendor), dan integrasi PostgreSQL (`eohub_db`) via Prisma.

---

## Ringkasan Arsitektur

1. **4 Role Terpisah**:
   - `USER` -> `/dashboard`
   - `PARTNER` -> `/partner/dashboard`
   - `VENDOR` -> `/vendor/dashboard`
   - `ADMIN` -> `/admin/dashboard`

2. **3 Form Login Terpisah (`portal`)**:
   - `user` -> hanya `USER`
   - `partner` -> hanya `PARTNER`
   - `vendor_admin` -> `VENDOR` & `ADMIN`
   - Login mendukung `email` atau `nomor telepon` + `kata sandi`.

3. **Form Register (Semua Role Kecuali `ADMIN`)**:
   - `USER`: `username`, `email`, `nomor`, `kata sandi`, `konfirmasi kata sandi`.
   - `PARTNER` & `VENDOR`: field akun di atas + **Identitas Bisnis** (`businessName`, `businessCategory`, `businessAddress`, `description`), **Legalitas** (`legalType`: `PERORANGAN`/`CV`/`PT`/`LAINNYA`, `nibNumber`/`npwpNumber`), dan **Dokumen** (`documentType`, `fileName`, `fileUrl`).

4. **Database PostgreSQL (`eohub_db`) dengan Prisma**:
   - `users` (1-to-1) `business_profiles` (1-to-many) `business_documents`.
   - Relasi menggunakan `onDelete: Cascade` dan index pada kolom kunci (`verificationStatus`, `businessProfileId`).
   - Koneksi dikonfigurasi di `.env` dengan user `devv` (sandi diisi manual oleh developer).

---

## Daftar File yang Dibuat & Diubah

- `prisma/schema.prisma` — Skema PostgreSQL (`User`, `BusinessProfile`, `BusinessDocument`, beserta enum `Role`, `LegalType`, `VerificationStatus`, `DocumentType`).
- `prisma/seed.mjs` — Script seed 4 akun demo (`npm run db:seed`).
- `.env` & `.env.example` — Konfigurasi `DATABASE_URL` untuk `eohub_db` (user `devv`) dan `AUTH_SECRET`.
- `package.json` — Menambahkan `prisma`, `@prisma/client`, dan script `db:seed`.
- `src/types/auth.ts` — Tipe `Role`, `RegisterableRole`, `LegalType`, `DocumentType`, `LoginInput` (`identifier`), `RegisterInput` (`username`, `email`, `phone`, `confirmPassword`, `businessProfile`).
- `src/validations/auth.validation.ts` — Validasi login (`email`/`nomor`) dan validasi register (`User` vs `Partner`/`Vendor`).
- `src/server/lib/prisma.ts` — Singleton PrismaClient.
- `src/server/lib/password.ts` — Hash & verifikasi kata sandi (`scryptSync` + `timingSafeEqual`).
- `src/server/lib/session-token.ts` — Signed JWT (`HMAC-SHA256` Web Crypto) dengan payload `sub`, `username`, `email`, `phone`, `role`.
- `src/server/lib/auth-cookies.ts` — Helper cookie sesi `HttpOnly` (`eohub_session`).
- `src/server/repositories/auth.repository.ts` — `PrismaAuthRepository` (query by email/phone, cek konflik `username`/`email`/`phone`, transaksi create user + `businessProfile` + `documents`).
- `src/server/services/auth.service.ts` — `loginWithPortal`, `registerUser`, `getCurrentUser`, `requireRole`.
- `src/app/api/auth/login/route.ts` — `POST /api/auth/login`.
- `src/app/api/auth/register/route.ts` — `POST /api/auth/register`.
- `src/app/api/auth/logout/route.ts` — `POST /api/auth/logout`.
- `src/app/api/auth/me/route.ts` — `GET /api/auth/me`.
- `src/proxy.ts` — Route guard RBAC & redirect `/login`, `/register`.
- `src/components/auth/LogoutButton.tsx` — Komponen tombol logout sederhana.
- `src/components/auth/AuthShell.tsx` — Layout shell bersama untuk `/login` dan `/register` (navbar, kolom info + timeline, card putih rounded, dan footer navy).
- `src/app/(auth)/login/page.tsx` — 3 form login (`email`/`nomor` + `kata sandi`) dengan tema EOHub.
- `src/app/(auth)/register/page.tsx` — Form register bertema EOHub (`User` 1-step; `Partner` & `Vendor` dengan stepper 3 tahap: `1 Identitas Bisnis`, `2 Legalitas`, `3 Dokumen`).

### File yang Dihapus (Agar Tidak Bentrok dengan Branch Tim)
- `src/app/page.tsx` (landing page)
- `src/app/(user)/dashboard/page.tsx`
- `src/app/(vendor-partner)/partner/dashboard/page.tsx`
- `src/app/(vendor)/vendor/dashboard/page.tsx`
- `src/app/(admin)/admin/dashboard/page.tsx`
- `src/components/auth/RoleDashboardView.tsx`
