export const vendorSections = {
  pesanan: {
    title: "Pesanan",
    description: "Kelola permintaan, jadwal, dan status pesanan masuk.",
  },
  layanan: {
    title: "Layanan & Paket",
    description: "Kelola katalog jasa, paket, harga, dan portfolio.",
  },
  kalender: {
    title: "Kalender",
    description: "Atur ketersediaan dan jadwal acara yang sudah dikonfirmasi.",
  },
  pelanggan: {
    title: "Pelanggan & Pesan",
    description: "Lihat riwayat pelanggan dan balas percakapan.",
  },
  keuangan: {
    title: "Keuangan",
    description: "Pantau pendapatan, pembayaran masuk, dan transaksi.",
  },
  ulasan: {
    title: "Ulasan",
    description: "Pantau rating dan balas masukan pelanggan.",
  },
  profil: {
    title: "Profil & Pengaturan",
    description: "Kelola identitas bisnis, kontak, dan preferensi akun.",
  },
} as const;

export type VendorSectionId = keyof typeof vendorSections;

export const vendorPartnerSections = {
  "order-requests": { title: "Order Requests" },
  "quotation-requests": { title: "Quotation Requests" },
  "confirmed-events": { title: "Confirmed Events" },
  calendar: { title: "Calendar" },
  "services-packages": { title: "Services & Packages" },
  "price-list": { title: "Price List" },
  portfolio: { title: "Portfolio" },
  payments: { title: "Payments" },
  reviews: { title: "Reviews" },
  documents: { title: "Documents" },
  messages: { title: "Messages" },
  profile: { title: "Profile" },
  settings: { title: "Settings" },
} as const;

export type VendorPartnerSectionId = keyof typeof vendorPartnerSections;
