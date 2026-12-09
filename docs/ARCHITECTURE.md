# Rancangan Arsitektur EOHub

**Status:** Rancangan tahap awal, modular monolith  
**Tanggal:** 2026-12-09

## 1. Baseline Repository

- Next.js App Router 16, React 19, TypeScript, Tailwind CSS 4.
- PostgreSQL 17 pada Docker Compose dan Prisma ORM 6.19.x.
- Sudah tersedia pemisahan route handler, service, repository, dan library server; autentikasi memakai session token/cookie serta role USER, PARTNER, VENDOR, ADMIN.
- Model bisnis aktif meliputi User, BusinessProfile, BusinessDocument, VendorPackage, PackageOrder, dan PackageOrderMessage.
- Dockerfile multi-stage dan Compose sudah tersedia. Compose saat ini memberi kredensial DB/fallback secret secara literal, menjalankan `prisma db push`, dan mempublikasikan port app serta DB; belum ada service Nginx.
- Belum ditemukan konfigurasi test atau berkas test pada pemeriksaan awal. README dan `.gitignore` mengandung conflict marker yang perlu diselesaikan sebelum dokumentasi tersebut diedit.

## 2. Prinsip Desain

- Pertahankan modular monolith dan struktur yang sudah dipahami tim; refactor bertahap pada fitur yang disentuh.
- Route handler menjadi adapter HTTP: parse request, validasi, panggil use case, petakan hasil/error ke status HTTP.
- Service/use case mengendalikan aturan bisnis, izin, dan transaksi; repository mengisolasi akses Prisma.
- UI tidak menjadi sumber otorisasi. Pemeriksaan autentikasi, role, dan ownership dilakukan di server pada batas use case.
- Prisma dan Next.js tetap detail infrastruktur/framework; logika domain tidak bergantung pada komponen UI.
- Kontrak API dan transisi status diuji, bukan hanya tampilan dashboard.

## 3. Arsitektur Runtime

```mermaid
flowchart LR
  Browser[Browser] -->|HTTPS| Nginx[Nginx reverse proxy]
  Nginx -->|HTTP internal| Web[Next.js App Router]
  Web --> Pages[Server Components and Client Components]
  Web --> API[Route Handlers REST]
  API --> Validation[Input validation]
  Validation --> UseCases[Services / use cases]
  UseCases --> Authz[Session, RBAC and ownership checks]
  UseCases --> Repositories[Repositories]
  Repositories --> Prisma[Prisma Client]
  Prisma --> DB[(PostgreSQL)]
  UseCases --> Audit[Audit service and structured logger]
  Audit --> DB
```

Nginx menjadi satu-satunya service yang menerima trafik publik pada production. App dan DB tetap pada jaringan internal Compose. Nginx menangani TLS termination (atau menerima TLS dari load balancer), forwarding header yang benar, batas ukuran request, dan kebijakan rate limiting dasar. Rahasia TLS dan kredensial tidak disimpan dalam image.

## 4. Batas Modul dan Struktur Direktori Sasaran

Struktur ini memperluas pola yang sudah ada, bukan memindahkan seluruh aplikasi sekaligus.

```text
src/
  app/
    (auth)/                  # halaman autentikasi
    (admin)/                 # dashboard admin
    (user)/                  # dashboard pelanggan
    (vendor)/                # dashboard vendor
    (vendor-partner)/        # dashboard partner
    api/                     # adapter REST per domain
  components/                # komponen presentasi yang dapat digunakan ulang
  server/
    domain/                  # tipe, aturan, dan kebijakan domain yang murni
    services/                 # use case; pertahankan service yang ada
    repositories/             # adapter persistensi Prisma
    integrations/             # storage, pembayaran/notifikasi bila disetujui
    lib/                      # session, Prisma, logger, helper server
  validations/                # schema/validator request terpusat
  types/                      # kontrak lintas modul yang memang diperlukan
prisma/
  schema.prisma
  migrations/
  seed.mjs
docs/
  SRS.md
  ARCHITECTURE.md
nginx/
  nginx.conf                  # reverse proxy; belum ada saat ini
```

Satu fitur baru sebaiknya memperkenalkan domain/policy hanya bila ada aturan yang membutuhkannya. Hindari membuat lapisan abstraksi kosong untuk semua folder sekaligus.

## 5. Pola Alur Request dan REST API

Contoh alur: `POST /api/package-orders` -> autentikasi session -> validasi payload -> service memeriksa status paket, kapasitas, role, dan kepemilikan -> repository menjalankan transaksi Prisma -> route handler mengembalikan respons JSON.

Kelompok endpoint yang sudah tampak pada route tree: `/api/auth`, `/api/admin`, `/api/vendor`, `/api/package-orders`, `/api/events`, `/api/payments`, `/api/invitations`, `/api/upload`, dan `/api/webhooks`. Setiap endpoint harus diaudit terhadap autentikasi, otorisasi resource, validasi input, batas request, dan bentuk error sebelum diperluas.

## 6. Model Data dan ERD Konseptual

ERD berikut memisahkan model yang ada dari `Event` yang diusulkan. `Event` bukan model yang sudah ada; penambahan relasinya menunggu keputusan kepemilikan event dan migrasi terencana. Untuk kompatibilitas, hubungan PackageOrder ke Event dapat bersifat opsional pada migrasi awal.

```mermaid
erDiagram
  USER ||--o| BUSINESS_PROFILE : owns
  BUSINESS_PROFILE ||--o{ BUSINESS_DOCUMENT : has
  BUSINESS_PROFILE ||--o{ VENDOR_PACKAGE : publishes
  USER ||--o{ PACKAGE_ORDER : places
  BUSINESS_PROFILE ||--o{ PACKAGE_ORDER : receives
  VENDOR_PACKAGE o|--o{ PACKAGE_ORDER : selected_for
  PACKAGE_ORDER ||--o{ PACKAGE_ORDER_MESSAGE : contains
  USER o|--o{ PACKAGE_ORDER_MESSAGE : sends
  USER ||--o{ EVENT : owns_proposed
  EVENT o|--o{ PACKAGE_ORDER : groups_proposed
  USER ||--o{ AUDIT_LOG : performs_proposed
```

`AUDIT_LOG` juga merupakan model/usulan baru. Rancangan minimal: id, actorUserId nullable untuk aksi sistem, action, resourceType, resourceId, metadata JSON yang disanitasi, createdAt; indeks pada actor, resource, dan waktu. Retensi dan kebutuhan ekspor perlu ditetapkan. Jangan menyimpan password, token, atau payload sensitif.

## 7. Authentication, RBAC, dan Keamanan

- Pertahankan mekanisme session saat ini selama audit membuktikan expiry, validasi signature, rotasi secret, dan cookie production aman.
- Terapkan guard di service/use case untuk role dan hubungan resource. Proxy hanya optimasi navigasi/redirect.
- Batasi pendaftaran role; admin hanya dapat dibuat melalui proses administratif yang aman.
- Tambahkan rate limiting untuk login, registrasi, OTP, dan endpoint sensitif; lakukan invalidasi session ketika akun dinonaktifkan atau kredensial berubah.
- Validasi server-side untuk JSON, query, parameter route, upload MIME/ukuran, serta batas panjang field. Gunakan error publik generik dan log internal tanpa data rahasia.
- Evaluasi proteksi CSRF untuk mutasi berbasis cookie, kebijakan CORS, security headers, SSRF pada URL eksternal, dan otorisasi unduhan dokumen.
- Pisahkan konfigurasi local/development/production; startup production gagal cepat bila secret/credential wajib tidak tersedia.

## 8. Logging, Audit, dan Pengujian

Logging aplikasi bersifat terstruktur dan memiliki request/correlation ID. Audit trail mencatat aksi bisnis/admin penting dan tidak dapat diubah lewat endpoint pengguna biasa. Kegagalan audit pada operasi sensitif harus memiliki kebijakan konsistensi yang ditentukan.

Strategi verifikasi bertahap:

1. Unit test aturan validasi, transisi status, izin, serta kalkulasi domain tanpa database.
2. Integration test repository dan API menggunakan PostgreSQL terisolasi serta seed deterministik; uji kasus akses lintas pengguna/role.
3. Jalankan lint, TypeScript/build, migrasi kosong-ke-terbaru, lalu smoke test endpoint utama pada Compose.
4. Tambahkan test UI alur utama bila tooling browser tersedia dan alur produk stabil.

Saat ini `package.json` belum menyediakan script test atau dependency test yang teridentifikasi; framework dan perintah test akan dipilih serta ditambahkan pada tahap implementasi pengujian, bukan dianggap sudah ada.

## 9. Docker dan Deployment

- Pertahankan Dockerfile multi-stage; jalankan image Next.js standalone non-root jika kompatibel dengan image saat ini.
- Compose production terdiri dari `nginx`, `app`, `db`, dan job migrasi sekali jalan. Service `app` menunggu DB sehat dan migrasi berhasil; gunakan `prisma migrate deploy`, bukan `prisma db push` untuk deployment yang mengelola migrasi.
- Gunakan environment/secrets untuk `DATABASE_URL`, session/auth secret, dan konfigurasi storage. Jangan sediakan fallback secret production atau credential literal.
- Persist data DB melalui volume dan dokumentasikan backup/restore. Ekspos port DB hanya pada profil development bila dibutuhkan.
- Tambahkan healthcheck dan restart policy yang sesuai; jangan menaruh secret dalam image, repo, atau log.

## 10. Urutan Implementasi yang Diusulkan

| Tahap | Hasil | Gerbang verifikasi |
| --- | --- | --- |
| 1. Analisis dan rancangan | SRS dan arsitektur ini; keputusan peran dan scope event | Tinjau kebutuhan dan keputusan terbuka bersama pemilik produk. |
| 2. Baseline & keamanan | Rapikan konfigurasi Compose/env, migration flow, dan verifikasi auth/RBAC yang ada | Build, lint/typecheck, migrasi, pemeriksaan endpoint akses negatif. |
| 3. Data & API event | Finalisasi ERD, migrasi Event/AuditLog yang disetujui, validasi dan kontrak REST | Unit/integration test PostgreSQL, termasuk migrasi dan ownership. |
| 4. Dashboard & audit | Alur dashboard responsif dan tampilan data event sesuai role, logging/audit | Test alur UI/API serta tinjau responsif dan aksesibilitas. |
| 5. Reverse proxy & rilis | Nginx, Compose production, deployment/backup runbook | Smoke test Compose dari clean start dan pemeriksaan konfigurasi keamanan. |

## 11. Kondisi Repository yang Perlu Ditangani

- `compose.yaml` memuat nilai kredensial/fallback secret dan menjalankan `prisma db push`.
- Belum ditemukan Nginx config maupun test files pada pemeriksaan awal.
- `README.md` dan `.gitignore` memiliki conflict marker; pastikan konflik tersebut memang kondisi kerja saat ini sebelum diedit pada tahap dokumentasi/deployment.
- Model `PackageOrder` menyimpan atribut acara sebagai snapshot string, sedangkan model Event mandiri belum tersedia. Migrasi perlu menjaga data pesanan yang telah ada.
