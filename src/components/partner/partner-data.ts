export type RequestStatus =
  | "Baru Masuk"
  | "Diterima"
  | "Aktif"
  | "Ditolak"
  | "Selesai";

export type PartnerRequest = {
  id: string;
  customer: string;
  contact: string;
  event: string;
  eventType: string;
  eventDate: string;
  dateValue: string;
  location: string;
  guestCount: number;
  vendor: string;
  service: string;
  package: string;
  requirements: string;
  total: number;
  dp: number;
  status: RequestStatus;
  received: string;
  deadline?: string;
  rejectionReason?: string;
};

export type PartnerTransaction = {
  id: string;
  requestId: string;
  customer: string;
  event: string;
  type: "DP" | "Pelunasan";
  date: string;
  amount: number;
  status: "Diterima" | "Menunggu";
};

export type PackageComponent = {
  id: string;
  name: string;
  vendor: string;
  serviceLevel: string;
  vendorCost: number;
  operationalCost: number;
  sellingPrice: number;
};

export const initialPartnerRequests: PartnerRequest[] = [
  {
    id: "REQ-2612",
    customer: "Maya & Aditya",
    contact: "maya.aditya@example.test",
    event: "Pernikahan Maya & Aditya",
    eventType: "Pernikahan",
    eventDate: "20 Desember 2026",
    dateValue: "2026-12-20",
    location: "The Westlake Resort, Yogyakarta",
    guestCount: 300,
    vendor: "Svara Event Atelier",
    service: "Dekorasi dan koordinasi vendor",
    package: "Wedding Signature",
    requirements:
      "Palet sage dan putih, area akad terpisah, persiapan venue selesai sebelum pukul 15.00.",
    total: 48000000,
    dp: 14400000,
    status: "Baru Masuk",
    received: "5 Des 2026",
  },
  {
    id: "REQ-2608",
    customer: "PT Nusantara",
    contact: "procurement@example.test",
    event: "Annual Company Gathering",
    eventType: "Corporate",
    eventDate: "17 Januari 2027",
    dateValue: "2027-01-17",
    location: "Hotel Tentrem, Yogyakarta",
    guestCount: 220,
    vendor: "Svara Event Atelier",
    service: "Produksi dan styling acara",
    package: "Corporate Essential",
    requirements:
      "Panggung untuk presentasi, signage perusahaan, dan area networking.",
    total: 32000000,
    dp: 9600000,
    status: "Diterima",
    received: "2 Des 2026",
    deadline: "2026-12-12",
  },
  {
    id: "REQ-2594",
    customer: "Nadia Putri",
    contact: "nadia.putri@example.test",
    event: "Engagement Nadia",
    eventType: "Pertunangan",
    eventDate: "12 Desember 2026",
    dateValue: "2026-12-12",
    location: "Rama Shinta Garden, Yogyakarta",
    guestCount: 120,
    vendor: "Svara Event Atelier",
    service: "Dekorasi acara",
    package: "Intimate Celebration",
    requirements: "Dekorasi intimate dengan bunga lokal dan meja keluarga.",
    total: 18000000,
    dp: 5400000,
    status: "Aktif",
    received: "28 Nov 2026",
    deadline: "2026-12-08",
  },
  {
    id: "REQ-2571",
    customer: "Dimas Prasetyo",
    contact: "dimas.prasetyo@example.test",
    event: "Birthday Dinner",
    eventType: "Perayaan",
    eventDate: "22 November 2026",
    dateValue: "2026-11-22",
    location: "Casa Grande, Yogyakarta",
    guestCount: 80,
    vendor: "Svara Event Atelier",
    service: "Styling dan backdrop",
    package: "Dinner Styling",
    requirements: "Backdrop minimalis, meja utama, dan dekorasi area foto.",
    total: 24000000,
    dp: 7200000,
    status: "Selesai",
    received: "12 Nov 2026",
    deadline: "2026-11-18",
  },
];

export const initialPartnerTransactions: PartnerTransaction[] = [
  {
    id: "PAY-8401",
    requestId: "REQ-2571",
    customer: "Dimas Prasetyo",
    event: "Birthday Dinner",
    type: "DP",
    date: "13 Nov 2026",
    amount: 7200000,
    status: "Diterima",
  },
  {
    id: "PAY-8402",
    requestId: "REQ-2571",
    customer: "Dimas Prasetyo",
    event: "Birthday Dinner",
    type: "Pelunasan",
    date: "19 Nov 2026",
    amount: 16800000,
    status: "Diterima",
  },
  {
    id: "PAY-8410",
    requestId: "REQ-2594",
    customer: "Nadia Putri",
    event: "Engagement Nadia",
    type: "DP",
    date: "29 Nov 2026",
    amount: 5400000,
    status: "Diterima",
  },
  {
    id: "PAY-8411",
    requestId: "REQ-2594",
    customer: "Nadia Putri",
    event: "Engagement Nadia",
    type: "Pelunasan",
    date: "8 Des 2026",
    amount: 12600000,
    status: "Menunggu",
  },
  {
    id: "PAY-8420",
    requestId: "REQ-2608",
    customer: "PT Nusantara",
    event: "Annual Company Gathering",
    type: "DP",
    date: "12 Des 2026",
    amount: 9600000,
    status: "Menunggu",
  },
];

export const initialPackageComponents: PackageComponent[] = [
  {
    id: "venue",
    name: "Venue & tata ruang",
    vendor: "Hotel Tentrem",
    serviceLevel: "Ballroom · Full day",
    vendorCost: 14000000,
    operationalCost: 1200000,
    sellingPrice: 18000000,
  },
  {
    id: "catering",
    name: "Katering",
    vendor: "Kusuma Catering",
    serviceLevel: "220 pax · Standard",
    vendorCost: 8800000,
    operationalCost: 600000,
    sellingPrice: 11000000,
  },
  {
    id: "production",
    name: "Produksi panggung",
    vendor: "Svara Production",
    serviceLevel: "Stage, sound & signage",
    vendorCost: 1900000,
    operationalCost: 500000,
    sellingPrice: 3000000,
  },
];

export const organizationMembers = [
  {
    name: "Sarah Anindita",
    title: "Managing Partner",
    contact: "sarah@svara.example.test",
    role: "Pengelola organisasi",
  },
  {
    name: "Raka Pradana",
    title: "Event Operations",
    contact: "raka@svara.example.test",
    role: "PIC pelaksanaan",
  },
  {
    name: "Nina Lestari",
    title: "Finance",
    contact: "nina@svara.example.test",
    role: "PIC pembayaran",
  },
];
