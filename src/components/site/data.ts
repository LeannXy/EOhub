export const navigation = [
  { label: "Beranda", href: "/#hero" },
  { label: "Cara Kerja", href: "/how-it-works" },
  { label: "Paket Acara", href: "/packages" },
  { label: "Inspirasi", href: "/inspirations" },
  { label: "Jadi Vendor", href: "/vendors" },
] as const;

export type NavigationItem = (typeof navigation)[number];

export function navigationPath(href: string) {
  const path = href.split("#", 1)[0];
  return path || "/";
}

export const footerGroups = [
  {
    heading: "Services",
    links: [
      { label: "Wedding Planning", href: "/packages" },
      { label: "Corporate Events", href: "/packages" },
      { label: "Private Parties", href: "/inspirations" },
      { label: "Vendor Directory", href: "/inspirations" },
    ],
  },
  {
    heading: "Categories",
    links: [
      { label: "Inspirasi", href: "/inspirations" },
      { label: "Cara Kerja", href: "/how-it-works" },
      { label: "Paket Acara", href: "/packages" },
      { label: "Jadi Vendor", href: "/vendors" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Terms of Service", href: "/#footer" },
      { label: "Privacy Policy", href: "/#footer" },
      { label: "Help Center", href: "/#final-cta" },
      { label: "Contact Us", href: "/#final-cta" },
    ],
  },
];
