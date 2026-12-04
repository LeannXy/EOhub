export type ArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string; id: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "blockquote"; text: string }
  | { type: "callout"; title: string; text: string }
  | { type: "table"; headers: string[]; rows: string[][] };

export type Article = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  coverImage: string;
  author: string;
  publishedAt: string;
  readingTime: string;
  featured: boolean;
  trending: boolean;
  content: ArticleBlock[];
};

export const articleCategories = [
  "Semua",
  "Wedding Tips",
  "Corporate Event",
  "Budget Planning",
  "Venue Guide",
  "Vendor Tips",
  "Event Planning",
  "Event Inspiration",
] as const;

export const articles: Article[] = [
  {
    id: "wedding-500-yogyakarta",
    slug: "biaya-wedding-500-tamu-yogyakarta",
    title: "Biaya Wedding 500 Tamu di Yogyakarta 2026",
    excerpt:
      "Panduan komprehensif untuk menyusun estimasi anggaran pernikahan dari venue hingga katering.",
    category: "Wedding Tips",
    tags: ["Wedding", "Budget", "Yogyakarta", "Venue"],
    coverImage: "/images/landing/hero-wedding.jpg",
    author: "Tim EOHub",
    publishedAt: "15 Okt 2025",
    readingTime: "12 menit",
    featured: true,
    trending: true,
    content: [
      {
        type: "paragraph",
        text:
          "Merencanakan pernikahan impian di Yogyakarta pada tahun 2026 membutuhkan persiapan matang, terutama dalam menyusun alokasi anggaran. Pilihan venue dan jadwal acara dapat memengaruhi total biaya secara signifikan.",
      },
      {
        type: "heading",
        level: 2,
        text: "Rincian Estimasi Biaya",
        id: "rincian-estimasi-biaya",
      },
      {
        type: "paragraph",
        text:
          "Untuk resepsi dengan kapasitas sekitar 500 tamu, berikut gambaran umum alokasi dana yang perlu dipertimbangkan.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Venue & katering: porsi terbesar, umumnya sekitar 40–50% dari anggaran.",
          "Dekorasi: Rp15.000.000–Rp30.000.000 tergantung kompleksitas.",
          "Dokumentasi foto & video: Rp10.000.000–Rp20.000.000 untuk liputan penuh.",
          "Rias & busana: Rp8.000.000–Rp15.000.000 untuk paket standar.",
          "Dana cadangan: sekitar 10% untuk kebutuhan tak terduga.",
        ],
      },
      {
        type: "heading",
        level: 3,
        text: "Contoh Alokasi Anggaran",
        id: "contoh-alokasi-anggaran",
      },
      {
        type: "table",
        headers: ["Komponen", "Estimasi", "Catatan"],
        rows: [
          ["Venue & Katering", "Rp40–70 juta", "Tergantung lokasi dan menu"],
          ["Dekorasi", "Rp15–30 juta", "Termasuk bunga dan pelaminan"],
          ["Dokumentasi", "Rp10–20 juta", "Foto dan video"],
          ["Rias & Busana", "Rp8–15 juta", "Paket pengantin dan keluarga"],
        ],
      },
      {
        type: "callout",
        title: "Punya budget Rp100 juta?",
        text:
          "Gunakan ringkasan kebutuhan acara sebagai awal diskusi bersama EOHub untuk menyusun pilihan yang lebih terukur.",
      },
      {
        type: "heading",
        level: 2,
        text: "Cara Mengendalikan Pengeluaran",
        id: "cara-mengendalikan-pengeluaran",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Tetapkan prioritas tamu, venue, makanan, dan dokumentasi.",
          "Bandingkan paket dari vendor yang menyediakan rincian biaya serupa.",
          "Batalkan elemen dekorasi yang hanya bersifat aksesori jika anggaran menipis.",
          "Siapkan buffer 10% sebelum kontrak final.",
        ],
      },
      {
        type: "blockquote",
        text:
          "Angka pada artikel ini merupakan estimasi editorial demonstrasi dan dapat berbeda berdasarkan venue, vendor, tanggal, serta kebutuhan acara.",
      },
    ],
  },
  {
    id: "venue-wedding-yogyakarta",
    slug: "10-venue-wedding-yogyakarta-nuansa-alam",
    title: "10 Venue Wedding Terbaik di Yogyakarta dengan Nuansa Alam",
    excerpt:
      "Cara menilai venue outdoor, taman, dan semi-open yang nyaman untuk tamu.",
    category: "Venue Guide",
    tags: ["Venue", "Wedding", "Yogyakarta"],
    coverImage: "/images/inspirations/concept-golden-hour.jpg",
    author: "Sasha Melati",
    publishedAt: "8 Okt 2025",
    readingTime: "8 menit",
    featured: false,
    trending: true,
    content: [
      {
        type: "paragraph",
        text:
          "Venue nuansa alam memberikan suasana hangat, tetapi pilihan terbaik tetap bergantung pada kapasitas, akses transportasi, fasilitas hujan, dan tata lintas tamu.",
      },
      {
        type: "heading",
        level: 2,
        text: "Cek Area dan Ketersediaan",
        id: "cek-area-ketersediaan",
      },
      {
        type: "list",
        items: [
          "Jarak parkir dan akses untuk tamu lansia.",
          "Ketersediaan ruang cadangan saat hujan.",
          "Kapasitas listrik untuk tata cahaya dan sound system.",
          "Aturan lokasi untuk dekorasi dan dokumentasi.",
        ],
      },
      {
        type: "callout",
        title: "Mulai dari kebutuhan tamu",
        text:
          "Tentukan jumlah tamu dan pola acara sebelum membandingkan venue. Ini membantu menghindari biaya transportasi dan dekorasi tambahan.",
      },
    ],
  },
  {
    id: "budget-catering",
    slug: "cara-hitung-budget-catering-pernikahan",
    title: "Cara Akurat Menghitung Budget Catering Pernikahan",
    excerpt:
      "Metode praktis untuk menghitung porsi, menu, dan biaya tambahan tanpa membuat anggaran membengkak.",
    category: "Budget Planning",
    tags: ["Catering", "Budget", "Wedding"],
    coverImage: "/images/packages/package-recommended.jpg",
    author: "Baskoro Adhi",
    publishedAt: "6 Okt 2025",
    readingTime: "7 menit",
    featured: false,
    trending: true,
    content: [
      {
        type: "paragraph",
        text:
          "Perhitungan catering sebaiknya dimulai dari jumlah tamu terkonfirmasi, format layanan, dan jenis menu. Porsi tambahan juga perlu dihitung sebagai cadangan operasional.",
      },
      {
        type: "heading",
        level: 2,
        text: "Faktor Utama Catering",
        id: "faktor-utama-catering",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Hitung tamu per kelompok.",
          "Tetapkan format prasmanan atau set menu.",
          "Tambahkan porsi cadangan sesuai kebijakan vendor.",
          "Pastikan biaya staf, perlengkapan, dan transportasi tercantum.",
        ],
      },
    ],
  },
  {
    id: "team-building-2026",
    slug: "tren-team-building-perusahaan-2026",
    title: "Tren Team Building Perusahaan 2026: Liburan dan Produktivitas",
    excerpt:
      "Menata agenda corporate yang menggabungkan pengalaman, tujuan tim, dan operasional yang jelas.",
    category: "Corporate Event",
    tags: ["Corporate", "Team Building", "Trends"],
    coverImage: "/images/landing/hero-corporate.jpg",
    author: "Tim EOHub",
    publishedAt: "10 Okt 2025",
    readingTime: "6 menit",
    featured: false,
    trending: true,
    content: [
      {
        type: "paragraph",
        text:
          "Team building yang efektif membangun tujuan bersama melalui agenda yang realistis. Program tidak perlu selalu berformat outbond; format workshop dan aktivitas lokal juga dapat ditimbang.",
      },
      {
        type: "heading",
        level: 2,
        text: "Susun Tujuan Sebelum Venue",
        id: "susun-tujuan-sebelum-venue",
      },
      {
        type: "list",
        items: [
          "Tentukan hasil yang diharapkan.",
          "Sesuaikan durasi dengan kalender peserta.",
          "Siapkan agenda cadangan saat cuaca berubah.",
          "Gabungkan sesi produktif dengan waktu istirahat.",
        ],
      },
    ],
  },
  {
    id: "corporate-gathering-checklist",
    slug: "checklist-corporate-gathering",
    title: "Checklist Corporate Gathering dari Konsep hingga Eksekusi",
    excerpt:
      "Daftar persiapan ringkas untuk meeting, gathering, dan acara internal perusahaan.",
    category: "Event Planning",
    tags: ["Corporate", "Checklist", "Planning"],
    coverImage: "/images/landing/package-corporate.jpg",
    author: "Baskoro Adhi",
    publishedAt: "3 Okt 2025",
    readingTime: "5 menit",
    featured: false,
    trending: false,
    content: [
      {
        type: "heading",
        level: 2,
        text: "Checklist Empat Pekan Sebelumnya",
        id: "checklist-empat-pekan",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Konfirmasi tujuan dan jumlah peserta.",
          "Pilih format venue dan kebutuhan AV.",
          "Tetapkan rundown dan penanggung jawab.",
          "Konfirmasi transportasi, konsumsi, dan registrasi.",
        ],
      },
    ],
  },
  {
    id: "vendor-dokumentasi",
    slug: "panduan-memilih-vendor-dokumentasi",
    title: "Panduan Memilih Vendor Dokumentasi Acara",
    excerpt:
      "Pertimbangan gaya visual, tim, timeline liputan, dan proses penyerahan hasil.",
    category: "Vendor Tips",
    tags: ["Vendor", "Dokumentasi", "Photography"],
    coverImage: "/images/inspirations/concept-future-summit.jpg",
    author: "Aura Kencana",
    publishedAt: "28 Sep 2025",
    readingTime: "6 menit",
    featured: false,
    trending: false,
    content: [
      {
        type: "heading",
        level: 2,
        text: "Tinjau Portofolio dan Lingkup Kerja",
        id: "tinjau-portofolio",
      },
      {
        type: "paragraph",
        text:
          "Pilih vendor berdasarkan kebutuhan visual dan skala acara, bukan hanya portofolio unggulan. Pastikan jumlah kru, durasi liputan, dan format hasil tercantum jelas.",
      },
    ],
  },
];
