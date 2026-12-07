export const partnerSections = {
  permintaan: {
    title: "Permintaan & Pesanan",
    description: "Tinjau permintaan baru dan kelola pesanan yang telah diterima.",
  },
  paket: {
    title: "Paket & Penawaran",
    description: "Susun komponen layanan, biaya, dan penawaran untuk klien.",
  },
  pelaksanaan: {
    title: "Pelaksanaan Acara",
    description: "Pantau acara aktif, tenggat, dan penyelesaian pekerjaan.",
  },
  keuangan: {
    title: "Keuangan",
    description: "Lihat pembayaran DP, pelunasan, dan riwayat transaksi.",
  },
  komunikasi: {
    title: "Pesan & Notifikasi",
    description: "Berkomunikasi dengan pihak terkait dan ikuti pembaruan.",
  },
  organisasi: {
    title: "Organisasi",
    description: "Informasi organisasi, anggota, kontak, dan preferensi.",
  },
} as const;

export type PartnerSectionId = keyof typeof partnerSections;
