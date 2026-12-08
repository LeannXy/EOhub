export type ClientStatus = "Aktif" | "Menunggu" | "Nonaktif";

export type PersonalClient = {
  id: string;
  name: string;
  email: string;
  phone: string;
  events: number;
  lifetimeValue: number;
  lastEvent: string;
  status: ClientStatus;
  eventType: string;
};

export type CorporateClient = {
  id: string;
  company: string;
  industry: string;
  pic: string;
  activeEvents: number;
  annualSpending: number;
  contract: string;
  accountManager: string;
  status: ClientStatus;
  headquarters: string;
  billingTerms: string;
  taxId: string;
  overview: string;
  members: {
    name: string;
    title: string;
    role: string;
  }[];
  eventConsultant: string;
};

export const personalClients: PersonalClient[] = [
  {
    id: "eleanor-vance",
    name: "Eleanor Vance",
    email: "e.vance@example.com",
    phone: "+62 812-1234-5678",
    events: 3,
    lifetimeValue: 1_992_000_000,
    lastEvent: "12 Okt 2025",
    status: "Aktif",
    eventType: "Pernikahan",
  },
  {
    id: "marcus-reed",
    name: "Marcus Reed",
    email: "m.reed@example.com",
    phone: "+62 813-9876-5432",
    events: 1,
    lifetimeValue: 720_000_000,
    lastEvent: "Menunggu",
    status: "Menunggu",
    eventType: "Korporat",
  },
  {
    id: "julian-black",
    name: "Julian Black",
    email: "j.black@example.com",
    phone: "Belum ditambahkan",
    events: 0,
    lifetimeValue: 0,
    lastEvent: "—",
    status: "Nonaktif",
    eventType: "Pernikahan",
  },
];

export const corporateClients: CorporateClient[] = [
  {
    id: "techcorp-global",
    company: "TechCorp Global",
    industry: "Teknologi & Pengembangan Perangkat Lunak",
    pic: "Sarah Jenkins",
    activeEvents: 3,
    annualSpending: 1_920_000_000,
    contract: "Retainer",
    accountManager: "Jane Doe",
    status: "Aktif",
    headquarters:
      "1 Innovation Way\nSilicon Valley, CA 94025\nUnited States",
    billingTerms: "Net 30 Hari",
    taxId: "98-7654321",
    overview:
      "TechCorp Global adalah penyedia solusi perangkat lunak enterprise. Mereka mengadakan town hall kuartalan, konferensi developer tahunan, dan offsite eksekutif. Kebutuhan acara mereka berfokus pada konektivitas cepat, tata suara dan visual premium, serta estetika venue modern dan minimalis.",
    members: [
      { name: "Sarah Jenkins", title: "VP of Operations", role: "Pemberi Persetujuan" },
      { name: "Marcus Chen", title: "Events Director", role: "PIC Acara Utama" },
      { name: "Elena Rodriguez", title: "Procurement", role: "Keuangan & Tagihan" },
    ],
    eventConsultant: "Robert Smith",
  },
  {
    id: "global-finance",
    company: "Global Finance",
    industry: "Keuangan",
    pic: "John Smith",
    activeEvents: 1,
    annualSpending: 720_000_000,
    contract: "Per Proyek",
    accountManager: "James D.",
    status: "Aktif",
    headquarters: "Jakarta, Indonesia",
    billingTerms: "Net 30 Hari",
    taxId: "—",
    overview:
      "Global Finance menyelenggarakan pertemuan klien dan acara internal untuk tim regionalnya.",
    members: [
      { name: "John Smith", title: "Corporate Affairs", role: "PIC Acara Utama" },
    ],
    eventConsultant: "Robert Smith",
  },
  {
    id: "nexus-retail",
    company: "Nexus Retail",
    industry: "Ritel",
    pic: "Alice Wong",
    activeEvents: 0,
    annualSpending: 0,
    contract: "Menunggu",
    accountManager: "Sarah M.",
    status: "Menunggu",
    headquarters: "Bandung, Indonesia",
    billingTerms: "Belum ditentukan",
    taxId: "—",
    overview:
      "Nexus Retail sedang menyiapkan kebutuhan acara dan proses kerja sama dengan EOHub.",
    members: [
      { name: "Alice Wong", title: "Procurement", role: "PIC Acara Utama" },
    ],
    eventConsultant: "Belum ditentukan",
  },
];

export function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
