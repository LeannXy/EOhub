export type RecommendedPackage = {
  id: "saver" | "recommended" | "premium";
  title: string;
  image: string;
  imageAlt: string;
  price: string;
  priceNote?: string;
  badge: string;
  features: string[];
  featured?: boolean;
};

export const recommendedPackages: RecommendedPackage[] = [
  {
    id: "saver",
    title: "PAKET HEMAT",
    image: "/images/packages/package-saver.jpg",
    imageAlt: "Tata meja acara pernikahan dengan dekorasi yang hangat",
    price: "Rp88.500.000",
    priceNote: "Hemat Rp11.500.000 dari budget",
    badge: "BUDGET FRIENDLY",
    features: [
      "Gedung serbaguna",
      "Katering 500 porsi (standard)",
      "Dekorasi standar & pelaminan",
      "Fotografer, MC & sound system",
      "Makeup & tim pelaksana",
    ],
  },
  {
    id: "recommended",
    title: "PAKET PALING SESUAI",
    image: "/images/packages/package-recommended.jpg",
    imageAlt: "Resepsi pernikahan dengan tata meja modern di dalam venue",
    price: "Rp99.500.000",
    priceNote: "Sesuai dengan kriteria modern minimalis Anda",
    badge: "REKOMENDASI EOHub",
    features: [
      "Venue strategis & akses mudah",
      "Katering 550 porsi dengan pilihan menu luas",
      "Dekorasi modern minimalis premium",
      "Foto & video cinematic highlight",
      "MC & hiburan akustik lengkap",
      "Undangan digital & WO lengkap",
    ],
    featured: true,
  },
  {
    id: "premium",
    title: "PAKET PREMIUM",
    image: "/images/packages/package-premium.jpg",
    imageAlt: "Ballroom hotel dengan lampu kristal untuk resepsi formal",
    price: "Rp118.000.000",
    priceNote: "+ Rp18.000.000 di atas budget",
    badge: "LUXURY TIER",
    features: [
      "Ballroom hotel bintang 5",
      "Katering premium 550 porsi",
      "Dekorasi premium & floral mewah",
      "Full cinematic & drone coverage",
      "Live band & sound system konser",
    ],
  },
];

export const comparisonRows = [
  {
    feature: "Kapasitas Tamu",
    saver: "500 porsi",
    recommended: "550 porsi",
    premium: "550 porsi",
  },
  {
    feature: "Tipe Venue",
    saver: "Gedung Serbaguna",
    recommended: "Auditorium / Semi-Hotel",
    premium: "Grand Ballroom Hotel",
  },
  {
    feature: "Dokumentasi",
    saver: "Foto Standard",
    recommended: "Foto & Video Highlight",
    premium: "Cinematic Full Package",
  },
  {
    feature: "Hiburan",
    saver: "Sound System",
    recommended: "Akustik Band",
    premium: "Live Full Band",
  },
  {
    feature: "Wedding Organizer",
    saver: "Tim Pelaksana",
    recommended: "Full Service WO",
    premium: "Premium Full Service WO",
  },
];
