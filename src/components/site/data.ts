export const navigation = [
  { label: "Beranda", href: "/#hero" },
  { label: "Cara Kerja", href: "/how-it-works" },
  { label: "Paket Acara", href: "/packages" },
  { label: "Inspirasi", href: "/inspirasi" },
  { label: "Jadi Mitra", href: "/vendors/join" },
] as const;

export type NavigationItem = (typeof navigation)[number];

export function navigationPath(href: string) {
  const path = href.split("#", 1)[0];
  return path || "/";
}

export const footerGroups = [
  {
    heading: "Rencanakan",
    links: [
      { label: "Buat rencana acara", href: "/planner" },
      { label: "Paket acara", href: "/packages" },
      { label: "Cari Vendor & Partner", href: "/vendors" },
    ],
  },
  {
    heading: "Jelajahi",
    links: [
      { label: "Cara Kerja", href: "/how-it-works" },
      { label: "Inspirasi acara", href: "/inspirasi" },
      { label: "Daftar sebagai vendor", href: "/vendors/join" },
    ],
  },
  {
    heading: "Akun",
    links: [
      { label: "Masuk", href: "/login" },
      { label: "Daftar akun", href: "/register" },
    ],
  },
];
