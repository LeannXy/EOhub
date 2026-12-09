# Software Requirements Specification (SRS)

**Produk:** EOHub  
**Status:** Draf tahap analisis  
**Tanggal:** 2026-12-09

## 1. Tujuan dan Ruang Lingkup

EOHub adalah aplikasi web untuk mengelola akun dan dashboard penyelenggaraan acara, serta menghubungkan pelanggan dengan penyedia jasa/vendor. Basis kode yang ada saat ini sudah memiliki autentikasi berbasis role, profil bisnis dan verifikasi vendor, katalog paket, permintaan paket, serta percakapan pada pesanan. Pengelolaan event sebagai entitas tersendiri belum tercermin dalam skema Prisma.

Dokumen ini menjadi baseline kebutuhan sebelum perluasan fitur. Sistem direncanakan sebagai modular monolith, bukan pemisahan ke microservices.

## 2. Pemangku Kepentingan dan Peran

| Peran | Tanggung jawab utama |
| --- | --- |
| USER | Mengelola profil, mencari paket/vendor, membuat permintaan layanan, melihat status dan berkomunikasi pada pesanan. |
| PARTNER | Menggunakan dashboard partner; cakupan kewenangan bisnisnya perlu dikonfirmasi sebelum fitur event baru ditetapkan. |
| VENDOR | Mengelola profil bisnis dan paket, menanggapi pesanan, serta berkomunikasi dengan pelanggan. |
| ADMIN | Meninjau verifikasi bisnis dan mengelola akun serta operasional platform. |

Registrasi publik yang terlihat saat ini menerima USER, PARTNER, dan VENDOR; ADMIN tidak boleh mendaftar sendiri.

## 3. Kebutuhan Fungsional

| ID | Kebutuhan |
| --- | --- |
| FR-01 | Pengguna dapat mendaftar dan masuk dengan kredensial yang tervalidasi. Sistem membuat session cookie yang tidak dapat diakses JavaScript. |
| FR-02 | Sistem menerapkan kontrol akses berdasarkan role pada halaman dan setiap operasi server; pemeriksaan halaman/proxy bukan satu-satunya lapisan otorisasi. |
| FR-03 | Vendor/partner dapat mengirim profil dan dokumen bisnis untuk ditinjau admin; status verifikasi terlihat dan mengendalikan akses sesuai kebijakan. |
| FR-04 | Vendor terverifikasi dapat membuat, mengubah, mengaktifkan, dan menonaktifkan paket; katalog publik hanya menampilkan data yang layak ditampilkan. |
| FR-05 | USER dapat membuat permintaan paket dengan informasi acara; vendor dapat menerima atau menolak permintaan. Perubahan status harus konsisten dan tercatat. |
| FR-06 | Pihak yang berwenang pada pesanan dapat melihat dan mengirim pesan yang terkait dengan pesanan tersebut. Pengguna lain tidak dapat mengaksesnya. |
| FR-07 | Dashboard menyajikan data sesuai role, termasuk ringkasan pesanan/profil dan status verifikasi. |
| FR-08 | Admin dapat meninjau pendaftaran bisnis dan mengelola status akun sesuai kewenangan. Perubahan administratif menghasilkan audit trail. |
| FR-09 | Tahap pengembangan berikutnya menambahkan pengelolaan event mandiri hanya setelah pemilik event, relasi event-pesanan, dan kebutuhan operasional disepakati. Kandidat minimal: nama, tipe, tanggal, lokasi, pemilik, status, dan catatan. |
| FR-10 | API mengembalikan respons konsisten untuk input tidak valid, belum terautentikasi, tidak berwenang, konflik state, data tidak ditemukan, dan kegagalan server. |

## 4. Kebutuhan Nonfungsional

- **Keamanan:** password disimpan sebagai hash; session memakai cookie `HttpOnly`, `SameSite`, dan `Secure` di production; rahasia dan kredensial database berasal dari environment/secrets, tanpa fallback production yang diketahui umum.
- **Otorisasi:** validasi role dan kepemilikan resource ditegakkan di service/use case untuk setiap mutasi dan pembacaan data privat.
- **Validasi:** semua payload API diperiksa di server, dibatasi ukurannya, dinormalisasi, dan tidak dipercaya hanya karena telah divalidasi di UI.
- **Audit dan logging:** aksi sensitif memiliki actor, aksi, resource, waktu, dan metadata yang sudah disanitasi. Password, token, dan data sensitif tidak dicatat.
- **Keandalan data:** migrasi skema terkontrol; perubahan multi-entitas yang harus atomik menggunakan transaksi.
- **Kinerja:** daftar data dipaginasi dan diindeks sesuai filter; dashboard memakai query agregat yang dibatasi.
- **Aksesibilitas dan responsif:** alur utama dapat digunakan pada layar mobile dan desktop serta mendukung navigasi keyboard.
- **Deployability:** aplikasi, database, dan reverse proxy dapat dijalankan lewat Compose; database tidak diekspos ke jaringan publik pada konfigurasi production.
- **Testability:** aturan domain diuji unit; API/repository dan kontrol akses diuji integrasi terhadap PostgreSQL yang terisolasi.

## 5. Batasan dan Asumsi

1. Baseline stack mengikuti repository: Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma ORM, Docker Compose. Versi Prisma saat ini 6.19.x; tidak ada kebutuhan upgrade yang dinyatakan.
2. Aplikasi saat ini menggunakan role USER, PARTNER, VENDOR, dan ADMIN serta model BusinessProfile, BusinessDocument, VendorPackage, PackageOrder, dan PackageOrderMessage.
3. Bahasa antarmuka utama diasumsikan Bahasa Indonesia; zona waktu dan mata uang perlu ditetapkan sebagai keputusan produk sebelum perhitungan jadwal/keuangan.
4. Arti operasional PARTNER (apakah EO/pengelola event, mitra, atau kategori lain) belum dapat dipastikan dari skema saja.
5. Pembayaran, invoice, notifikasi eksternal, daftar tamu, task/event rundown, dan multi-tenant organisasi tidak dimasukkan ke baseline sampai kebutuhan dikonfirmasi.

## 6. Kriteria Penerimaan Tingkat Produk

- Tiap role hanya dapat mengakses data dan tindakan yang diizinkan, termasuk ketika memanggil API secara langsung.
- Alur registrasi, verifikasi bisnis, katalog, permintaan paket, respons vendor, dan percakapan dapat diselesaikan end-to-end.
- Input tidak valid dan transisi status yang bersaing ditangani konsisten tanpa kebocoran detail internal.
- Aksi admin dan perubahan status bisnis yang sensitif dapat ditelusuri melalui audit trail.
- Unit test, integration test, lint, typecheck/build, migrasi, dan pemeriksaan Compose lulus pada lingkungan yang didokumentasikan.
- Deployment hanya mempublikasikan Nginx; aplikasi dan PostgreSQL berada pada jaringan internal Compose, kecuali kebutuhan operasional lokal.

## 7. Keputusan yang Dibutuhkan Sebelum Implementasi Domain Event

- Apakah PARTNER adalah penyelenggara EO dan siapa pemilik/creator sebuah event?
- Apakah satu event dapat memiliki banyak vendor/pesanan, dan apakah pesanan lama harus dikaitkan dengan event baru?
- Apakah MVP memerlukan rundown/tugas, anggaran, guest list, pembayaran, atau cukup ringkasan event dan pesanan?
- Apakah USER adalah pelanggan/pemilik event, sementara PARTNER mengelola event atas nama pelanggan?
