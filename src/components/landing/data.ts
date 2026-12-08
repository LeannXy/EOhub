import {
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Cake,
  Camera,
  Check,
  CircleHelp,
  Eye,
  Flower2,
  GraduationCap,
  Headphones,
  Heart,
  Mic,
  Rocket,
  Sparkles,
  Utensils,
  Users,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

export const categories: {
  label: string;
  packageCategory?: string;
  Icon: LucideIcon;
}[] = [
  { label: "Wedding", packageCategory: "Wedding", Icon: Heart },
  { label: "Seminar", packageCategory: "Seminar", Icon: Users },
  {
    label: "Corporate Gathering",
    packageCategory: "Corporate Gathering",
    Icon: Building2,
  },
  { label: "Catering", packageCategory: "Catering", Icon: Utensils },
  {
    label: "Photobooth 360",
    packageCategory: "Photobooth 360",
    Icon: Camera,
  },
  { label: "Dekorasi", packageCategory: "Dekorasi", Icon: Flower2 },
  { label: "Rapat Resmi", Icon: BriefcaseBusiness },
  {
    label: "Peluncuran Produk",
    packageCategory: "Product Launch",
    Icon: Rocket,
  },
  { label: "Ulang Tahun", Icon: Cake },
  { label: "Wisuda", Icon: GraduationCap },
  { label: "Pengajian", Icon: BookOpen },
  { label: "Konferensi", Icon: Mic },
  { label: "Acara Lainnya", Icon: CircleHelp },
];

export const steps = [
  {
    number: "01",
    title: "Pilih Jenis Acara",
    description:
      "Tentukan kategori acara yang ingin Anda selenggarakan melalui berbagai opsi yang tersedia.",
  },
  {
    number: "02",
    title: "Detail Lokasi",
    description:
      "Masukkan lokasi, tanggal, dan perkiraan jumlah tamu untuk mendapatkan rekomendasi terbaik.",
  },
  {
    number: "03",
    title: "Konsep & Budget",
    description:
      "Tentukan konsep desain dan anggaran yang Anda miliki. Kami akan mencarikan opsi yang sesuai.",
  },
  {
    number: "04",
    title: "Dapatkan Paket",
    description:
      "Pilih paket terbaik, lakukan booking, dan pantau progres persiapan acara Anda.",
  },
];

export const benefits: { title: string; description: string; Icon: LucideIcon }[] = [
  {
    title: "Satu Platform",
    description:
      "Semua kebutuhan acara mulai dari venue hingga souvenir dalam satu genggaman.",
    Icon: Sparkles,
  },
  {
    title: "Budget-Matched",
    description:
      "Sistem kami mencocokkan vendor terbaik sesuai dengan anggaran yang Anda miliki.",
    Icon: WalletCards,
  },
  {
    title: "Vendor Terverifikasi",
    description:
      "Hanya vendor berkualitas dengan rekam jejak terpercaya yang ada di platform kami.",
    Icon: BadgeCheck,
  },
  {
    title: "Harga Transparan",
    description:
      "Tidak ada biaya tersembunyi. Semua harga tercantum jelas sejak awal perencanaan.",
    Icon: Eye,
  },
  {
    title: "Konsultan Acara",
    description:
      "Dapatkan dukungan dari tim ahli kami untuk memastikan acara Anda berjalan sempurna.",
    Icon: Headphones,
  },
  {
    title: "Persiapan Terpantau",
    description:
      "Pantau update progres persiapan secara real-time melalui dashboard khusus.",
    Icon: Check,
  },
];

export const packages = [
  {
    type: "Essential",
    name: "Wedding Essential",
    price: "Rp50 juta",
    image: "/images/landing/package-essential.jpg",
    imageAlt: "Dekorasi pernikahan intim di taman dengan lampu hangat",
    features: [
      "Maksimal 300 tamu",
      "Venue & catering standar",
      "Dekorasi minimalis",
      "Dokumentasi dasar",
    ],
  },
  {
    type: "Paling Populer",
    name: "Wedding Complete",
    price: "Rp95 juta",
    image: "/images/landing/package-complete.jpg",
    imageAlt: "Dekorasi ballroom pernikahan dengan bunga dan aksen emas",
    features: [
      "Maksimal 500 tamu",
      "Venue & catering premium",
      "Dekorasi elegan & modern",
      "Dokumentasi foto & video",
      "Tim EO lapangan (5 orang)",
    ],
    featured: true,
  },
  {
    type: "Corporate",
    name: "Corporate Event",
    price: "Rp45 juta",
    image: "/images/landing/package-corporate.jpg",
    imageAlt: "Ruang acara korporat modern dengan layar presentasi",
    features: [
      "Maksimal 200 peserta",
      "Meeting room & snack bar",
      "Sound system & projector",
      "Moderator & pembicara opsional",
    ],
  },
];

export const testimonials = [
  {
    quote:
      "Rencana pernikahan kami yang awalnya terasa mustahil diselesaikan dalam 3 bulan, jadi sangat mudah berkat platform EOHub. Semuanya transparan!",
    name: "Anisa & Dimas",
    role: "Wedding Client",
  },
  {
    quote:
      "Proses procurement vendor kantor jadi lebih cepat dan akuntabel. Kami bisa memantau budget setiap saat tanpa harus bolak-balik email.",
    name: "Budi Santoso",
    role: "HR Manager, Tech Corp",
  },
];
