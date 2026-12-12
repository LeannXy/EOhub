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
    heading: "Services",
    links: [
      { label: "Wedding Planning", href: "/planner" },
      { label: "Corporate Events", href: "/planner" },
      { label: "Private Parties", href: "/planner" },
      { label: "Vendor Directory", href: "/vendors" },
    ],
  },
  {
    heading: "Categories",
    links: [
      { label: "Inspirasi", href: "/inspirasi" },
      { label: "Cara Kerja", href: "/how-it-works" },
      { label: "Paket Acara", href: "/packages" },
      { label: "Jadi Mitra", href: "/vendors/join" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Terms of Service", href: "/register" },
      { label: "Privacy Policy", href: "/register" },
      { label: "Help Center", href: "/how-it-works" },
      { label: "Contact Us", href: "/vendors/join" },
    ],
  },
];
