export type Inspiration = {
  slug: string;
  articleSlug: string;
  title: string;
  category: string;
  city: string;
  style: string;
  image: string;
  imageAlt: string;
  tags: string[];
  layout: string;
};

export const inspirations: Inspiration[] = [
  {
    slug: "midnight-orchid-gala",
    articleSlug: "biaya-wedding-500-tamu-yogyakarta",
    title: "Midnight Orchid Gala",
    category: "Wedding",
    city: "Jakarta",
    style: "Modern",
    image: "/images/inspirations/concept-midnight-orchid.jpg",
    imageAlt: "Resepsi malam dengan rangkaian anggrek dan pencahayaan hangat",
    tags: ["Classic Navy", "Grand Ballroom Luxe", "Royal Excellence"],
    layout: "lg:row-span-2",
  },
  {
    slug: "future-summit",
    articleSlug: "panduan-memilih-vendor-dokumentasi",
    title: "The Future Summit",
    category: "Corporate",
    city: "Bali",
    style: "Modern",
    image: "/images/inspirations/concept-future-summit.jpg",
    imageAlt: "Panggung konferensi modern dengan layar digital berwarna biru",
    tags: ["Eco-Friendly Corporate", "Industrial Chic"],
    layout: "lg:row-span-2",
  },
  {
    slug: "golden-hour-al-fresco",
    articleSlug: "10-venue-wedding-yogyakarta-nuansa-alam",
    title: "Golden Hour Al Fresco",
    category: "Social Event",
    city: "Bandung",
    style: "Rustic",
    image: "/images/inspirations/concept-golden-hour.jpg",
    imageAlt: "Makan malam outdoor di bawah pohon saat matahari terbenam",
    tags: ["Minimalist Loft", "Eco-Friendly Corporate"],
    layout: "lg:row-span-2",
  },
  {
    slug: "monolith-emerald-reveal",
    articleSlug: "tren-team-building-perusahaan-2026",
    title: "Monolith Emerald Reveal",
    category: "Launch Event",
    city: "Jakarta",
    style: "Elegant",
    image: "/images/inspirations/concept-monolith-emerald.jpg",
    imageAlt: "Acara peluncuran produk dalam ruang pamer modern",
    tags: ["Eco-Friendly Corporate", "Industrial Chic"],
    layout: "lg:col-span-2",
  },
  {
    slug: "knowledge-hub-series",
    articleSlug: "checklist-corporate-gathering",
    title: "Knowledge Hub Series",
    category: "Seminar",
    city: "Surabaya",
    style: "Minimalist",
    image: "/images/inspirations/concept-knowledge-hub.jpg",
    imageAlt: "Ruang seminar korporat dengan meja dan layar presentasi",
    tags: ["Minimalist Loft", "Industrial Chic"],
    layout: "",
  },
];

export const moods = [
  {
    title: "Royal Excellence",
    description:
      "Navy, gold, dan putih untuk kesan megah dan profesional.",
    colors: ["#172641", "#f0bf50", "#f8f9fb"],
  },
  {
    title: "Modern Sage",
    description:
      "Keseimbangan alam yang tenang untuk acara outdoor.",
    colors: ["#e8e4d7", "#7d957c", "#faf8ef"],
  },
  {
    title: "Industrial Chic",
    description:
      "Minimalisme urban untuk konferensi kreatif.",
    colors: ["#222731", "#7f8a9b", "#e7ebf1"],
  },
  {
    title: "Traditional Grandeur",
    description:
      "Palet klasik Indonesia untuk pernikahan adat yang mewah.",
    colors: ["#8b142e", "#d9a83b", "#e6c46b"],
  },
];

export const stylists = [
  {
    name: "Aura Kencana",
    role: "Master of Floral Arts",
    image: "/images/inspirations/stylist-aura-kencana.jpg",
  },
  {
    name: "Baskoro Adhi",
    role: "Corporate Strategist",
    image: "/images/inspirations/stylist-baskoro-adhi.jpg",
  },
  {
    name: "Sasha Melati",
    role: "Avant-Garde Stylist",
    image: "/images/inspirations/stylist-sasha-melati.jpg",
  },
];
