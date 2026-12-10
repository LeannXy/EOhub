export type CatalogPackage = {
  slug: string;
  isDemo?: boolean;
  isOrderable?: boolean;
  name: string;
  category: string;
  vendor: string;
  vendorUsername?: string;
  location: string;
  price: number;
  guests: { min: number; max: number };
  guestCapacityLabel?: string;
  duration: string;
  rating: number;
  reviewCount: number;
  description: string;
  images: string[];
  inclusions: string[];
  specifications: string[];
  services: string[];
  vendorDescription: string;
  vendorInitials: string;
  vendorVerified?: boolean;
  reviews: {
    name: string;
    rating: number;
    date: string;
    comment: string;
    vendorReply?: string | null;
    status?: "PUBLISHED" | "SIMULATED";
    verifiedPurchase?: true;
    createdAt?: string;
  }[];
};

export function getPublishedVerifiedReviews(item: CatalogPackage) {
  if (item.isOrderable !== true || item.vendorVerified !== true) return [];
  return item.reviews.filter(
    (review) =>
      review.status === "PUBLISHED" && review.verifiedPurchase === true,
  );
}

export function getPackageDisplayReviews(item: CatalogPackage) {
  if (item.isDemo) {
    return item.reviews.filter((review) => review.status === "SIMULATED");
  }
  return getPublishedVerifiedReviews(item);
}

export const catalogPackages: CatalogPackage[] = [
  {
    slug: "wedding-essential-jogja",
    isDemo: true,
    name: "Wedding Essential Jogja",
    category: "Wedding",
    vendor: "Selo Wedding Studio",
    location: "Yogyakarta",
    price: 88500000,
    guests: { min: 300, max: 500 },
    duration: "12 jam",
    rating: 4.9,
    reviewCount: 2,
    description:
      "Paket pernikahan hangat untuk resepsi dengan pendampingan EO, venue nyaman, dan kebutuhan utama yang sudah terstruktur.",
    images: [
      "/images/packages/package-saver.jpg",
      "/images/landing/package-essential.jpg",
      "/images/landing/package-complete.jpg",
    ],
    inclusions: [
      "Gedung serbaguna",
      "Katering 500 porsi",
      "Dekorasi standar & pelaminan",
      "Fotografer, MC & sound system",
      "Makeup & tim pelaksana",
    ],
    specifications: [
      "Kapasitas 300–500 tamu",
      "Area layanan Yogyakarta",
      "Durasi layanan 12 jam",
      "Ketersediaan perlu dikonfirmasi",
    ],
    services: ["Venue", "Catering", "Dekorasi", "Dokumentasi"],
    vendorDescription:
      "Studio penyelenggara acara yang berfokus pada pernikahan intim dan resepsi keluarga.",
    vendorInitials: "SW",
    reviews: [
      {
        name: "Ayu & Bima",
        rating: 5,
        date: "12 Apr 2026",
        status: "SIMULATED",
        comment:
          "Detail acara tertata rapi dan vendor mudah dikomunikasikan.",
      },
      {
        name: "Nadia",
        rating: 4.8,
        date: "28 Mar 2026",
        status: "SIMULATED",
        comment:
          "Paket sesuai kebutuhan awal dan ringkas untuk perencanaan.",
      },
    ],
  },
  {
    slug: "modern-minimal-wedding",
    name: "Modern Minimal Wedding",
    category: "Wedding",
    vendor: "Svara Event Atelier",
    location: "Jakarta",
    price: 99500000,
    guests: { min: 400, max: 550 },
    duration: "14 jam",
    rating: 4.9,
    reviewCount: 24,
    description:
      "Konsep pernikahan modern-minimalis dengan venue strategis, estetika yang konsisten, dan koordinasi lengkap.",
    images: [
      "/images/packages/package-recommended.jpg",
      "/images/landing/package-complete.jpg",
      "/images/landing/package-essential.jpg",
    ],
    inclusions: [
      "Venue strategis",
      "Katering 550 porsi",
      "Dekorasi modern minimalis",
      "Foto & video cinematic",
      "MC, hiburan akustik & WO",
      "Undangan digital",
    ],
    specifications: [
      "Kapasitas 400–550 tamu",
      "Area layanan Jabodetabek",
      "Durasi layanan 14 jam",
      "Konsep dekorasi dapat disesuaikan",
    ],
    services: ["Venue", "Catering", "Dekorasi", "Dokumentasi", "Event Organizer"],
    vendorDescription:
      "Atelier acara yang mengutamakan komposisi visual, koordinasi, dan pengalaman tamu.",
    vendorInitials: "SA",
    reviews: [
      {
        name: "Tania & Arga",
        rating: 5,
        date: "3 May 2026",
        comment:
          "Susunan paket mudah dipahami dan tampilannya sangat selaras.",
      },
    ],
  },
  {
    slug: "grand-ballroom-premium",
    name: "Grand Ballroom Premium",
    category: "Wedding",
    vendor: "Nusa Luxury Events",
    location: "Bali",
    price: 118000000,
    guests: { min: 500, max: 700 },
    duration: "16 jam",
    rating: 4.9,
    reviewCount: 31,
    description:
      "Ballroom hotel premium dengan floral mewah, dokumentasi cinematic, dan dukungan tim pelaksana penuh.",
    images: [
      "/images/packages/package-premium.jpg",
      "/images/landing/package-complete.jpg",
      "/images/landing/hero-wedding.jpg",
    ],
    inclusions: [
      "Ballroom hotel bintang 5",
      "Katering premium",
      "Dekorasi floral premium",
      "Cinematic full coverage",
      "Live band & sound system",
      "Wedding organizer premium",
    ],
    specifications: [
      "Kapasitas 500–700 tamu",
      "Area layanan Bali",
      "Durasi layanan 16 jam",
      "Kontrak dan timeline didiskusikan sebelum pemesanan",
    ],
    services: ["Venue", "Catering", "Dekorasi", "Dokumentasi", "Entertainment"],
    vendorDescription:
      "Tim EO untuk acara premium, gala, dan pernikahan berkapasitas besar.",
    vendorInitials: "NL",
    reviews: [
      {
        name: "Melisa",
        rating: 5,
        date: "19 Feb 2026",
        comment:
          "Paket premium yang informasinya lengkap dan mudah dibandingkan.",
      },
    ],
  },
  {
    slug: "corporate-gathering-suite",
    name: "Corporate Gathering Suite",
    category: "Corporate Gathering",
    vendor: "Kota Meeting Works",
    location: "Jakarta",
    price: 45000000,
    guests: { min: 100, max: 200 },
    duration: "8 jam",
    rating: 4.7,
    reviewCount: 22,
    description:
      "Sesi gathering perusahaan yang tertata dengan meeting room, konsumsi, sound system, dan pendukung presentasi.",
    images: [
      "/images/landing/package-corporate.jpg",
      "/images/landing/hero-corporate.jpg",
      "/images/how-it-works/budget-dashboard.jpg",
    ],
    inclusions: [
      "Meeting room",
      "Snack & makan siang",
      "Sound system & projector",
      "Meja registrasi",
      "Tim koordinasi",
    ],
    specifications: [
      "Kapasitas 100–200 peserta",
      "Area layanan Jabodetabek",
      "Durasi layanan 8 jam",
      "Layout ruang dapat disesuaikan",
    ],
    services: ["Meeting Room", "Catering", "Audio Visual", "Koordinasi"],
    vendorDescription:
      "Partner operasional untuk rapat, gathering, seminar, dan peluncuran.",
    vendorInitials: "KM",
    reviews: [
      {
        name: "Tim HR Carta",
        rating: 4.7,
        date: "8 Mar 2026",
        comment:
          "Tampilan paket membantu tim memilih kebutuhan secara cepat.",
      },
    ],
  },
  {
    slug: "seminar-business-class",
    name: "Seminar Business Class",
    category: "Seminar",
    vendor: "Forum Hall Indonesia",
    location: "Bandung",
    price: 32000000,
    guests: { min: 80, max: 150 },
    duration: "6 jam",
    rating: 4.6,
    reviewCount: 14,
    description:
      "Paket seminar profesional dengan auditorium, registrasi, audio visual, dan konsumsi peserta.",
    images: [
      "/images/landing/hero-corporate.jpg",
      "/images/how-it-works/budget-dashboard.jpg",
      "/images/landing/package-corporate.jpg",
    ],
    inclusions: [
      "Auditorium",
      "Panggung & backdrop",
      "Sound system",
      "Proyektor & operator",
      "Snack peserta",
    ],
    specifications: [
      "Kapasitas 80–150 peserta",
      "Area layanan Bandung",
      "Durasi layanan 6 jam",
      "Ticketing dibahas terpisah",
    ],
    services: ["Venue", "Audio Visual", "Catering", "Dokumentasi"],
    vendorDescription:
      "Venue dan penyedia layanan seminar untuk komunitas serta perusahaan.",
    vendorInitials: "FH",
    reviews: [
      {
        name: "Andra",
        rating: 4.6,
        date: "14 Jan 2026",
        comment:
          "Informasi fasilitas cukup jelas untuk kebutuhan persiapan.",
      },
    ],
  },
  {
    slug: "product-launch-spotlight",
    name: "Product Launch Spotlight",
    category: "Product Launch",
    vendor: "Luma Brand Experience",
    location: "Jakarta",
    price: 68000000,
    guests: { min: 150, max: 300 },
    duration: "10 jam",
    rating: 4.8,
    reviewCount: 16,
    description:
      "Pengalaman peluncuran produk dengan konsep panggung berfokus pada produk, pencahayaan, dan konten media.",
    images: [
      "/images/landing/hero-corporate.jpg",
      "/images/landing/package-corporate.jpg",
      "/images/packages/package-premium.jpg",
    ],
    inclusions: [
      "Area pamer produk",
      "Panggung & lighting",
      "Screen presentasi",
      "Registrasi tamu",
      "Dokumentasi brand",
    ],
    specifications: [
      "Kapasitas 150–300 tamu",
      "Area layanan Jabodetabek",
      "Durasi layanan 10 jam",
      "Brand asset disiapkan sebelum produksi",
    ],
    services: ["Produksi", "Lighting", "Dokumentasi", "Koordinasi"],
    vendorDescription:
      "Agency pengalaman merek untuk peluncuran produk dan press preview.",
    vendorInitials: "LB",
    reviews: [
      {
        name: "Kreasi Kita",
        rating: 4.8,
        date: "21 Mar 2026",
        comment:
          "Deskripsi paket memudahkan tim untuk menyusun brief awal.",
      },
    ],
  },
];
