export const dashboardSections = {
  notifikasi: {
    title: "Notifikasi",
    description: "Kelola pembaruan acara, persetujuan, dan pesan terbaru.",
  },
  pengaturan: {
    title: "Pengaturan",
    description: "Atur preferensi akun, komunikasi, privasi, dan tampilan.",
  },
  profil: {
    title: "Profil Pengguna",
    description: "Kelola identitas akun dan kontak yang digunakan EOHub.",
  },
  planner: {
    title: "Planner",
    description: "Susun konsep, kebutuhan, jadwal, dan anggaran acara.",
  },
  "acara-saya": {
    title: "Acara Saya",
    description: "Pantau semua acara yang sedang dan pernah direncanakan.",
  },
  favorit: {
    title: "Favorit",
    description: "Vendor dan paket yang Anda simpan untuk dipertimbangkan.",
  },
  ulasan: {
    title: "Rating & Ulasan",
    description: "Lihat paket yang pernah dipesan dan ulasan yang Anda simpan.",
  },
  rencana: {
    title: "Rencana Tersimpan",
    description: "Lanjutkan konsep acara yang belum diselesaikan.",
  },
  proposal: {
    title: "Proposal",
    description: "Tinjau penawaran dan proposal dari vendor.",
  },
  timeline: {
    title: "Timeline",
    description: "Ikuti tahapan persiapan acara secara berurutan.",
  },
  persetujuan: {
    title: "Persetujuan",
    description: "Keputusan yang masih menunggu konfirmasi Anda.",
  },
  undangan: {
    title: "Undangan Digital",
    description: "Kelola tautan undangan dan status pengiriman.",
  },
  tamu: {
    title: "Daftar Tamu",
    description: "Susun daftar tamu, RSVP, dan kelompok undangan.",
  },
  pembayaran: {
    title: "Pembayaran",
    description: "Lihat tagihan dari pesanan yang telah dikonfirmasi vendor dan riwayat pembayaran.",
  },
  dokumen: {
    title: "Dokumen",
    description: "Temukan kontrak, rancangan, dan berkas acara.",
  },
  pesan: {
    title: "Pesan",
    description: "Percakapan dengan planner dan vendor EOHub.",
  },
} as const;

export type DashboardSectionId = keyof typeof dashboardSections;
