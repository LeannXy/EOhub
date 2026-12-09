export const PAYMENT_STORE_EVENT = "eohub:payment-simulation-updated";

const STORAGE_KEY = "eohub:payment-simulation:v1";
const PAYMENT_STATUSES = [
  "PENDING",
  "UNDER_REVIEW",
  "PAID",
  "FAILED",
  "EXPIRED",
  "REJECTED",
] as const;
const PAYMENT_METHODS = [
  "VIRTUAL_ACCOUNT",
  "QRIS",
  "MANUAL_TRANSFER",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type PaymentInstallmentId =
  | "deposit"
  | "second"
  | "final"
  | "settlement";

export type PaymentCustomer = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

export type PaymentBooking = {
  id: string;
  userId: string;
  source: "order" | "demo";
  packageId: string | null;
  packageName: string;
  vendorName: string;
  packagePrice: number;
  eventName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  note: string;
  bookingStatus: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  customer: PaymentCustomer;
};

export type DemoPaymentBooking = PaymentBooking & {
  source: "demo";
  packageId: string;
};

export type PaymentStatusChange = {
  status: PaymentStatus;
  at: string;
  note: string;
};

export type PaymentProofMetadata = {
  fileName: string;
  contentType: string;
  size: number;
};

export type PaymentTransaction = {
  id: string;
  userId: string;
  bookingId: string;
  installmentId: PaymentInstallmentId;
  installmentLabel: string;
  amount: number;
  method: PaymentMethod;
  methodLabel: string;
  status: PaymentStatus;
  reference: string;
  createdAt: string;
  expiresAt: string;
  proof: PaymentProofMetadata | null;
  reviewNote: string | null;
  statusHistory: PaymentStatusChange[];
};

export type PaymentSimulationStore = {
  version: 1;
  demoBookings: DemoPaymentBooking[];
  transactions: PaymentTransaction[];
};

export type PaymentInstallment = {
  id: Exclude<PaymentInstallmentId, "settlement">;
  label: string;
  percentage: number;
  amount: number;
  dueLabel: string;
  dueDate: string | null;
};

const EMPTY_STORE: PaymentSimulationStore = {
  version: 1,
  demoBookings: [],
  transactions: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPaymentStatus(value: unknown): value is PaymentStatus {
  return typeof value === "string" &&
    PAYMENT_STATUSES.includes(value as PaymentStatus);
}

function isPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === "string" &&
    PAYMENT_METHODS.includes(value as PaymentMethod);
}

function isPaymentCustomer(value: unknown): value is PaymentCustomer {
  return isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.email === "string" &&
    typeof value.phone === "string";
}

function isDemoBooking(value: unknown): value is DemoPaymentBooking {
  return isRecord(value) &&
    value.source === "demo" &&
    typeof value.id === "string" &&
    typeof value.userId === "string" &&
    typeof value.packageId === "string" &&
    typeof value.packageName === "string" &&
    typeof value.vendorName === "string" &&
    typeof value.packagePrice === "number" &&
    Number.isSafeInteger(value.packagePrice) &&
    typeof value.eventName === "string" &&
    typeof value.eventType === "string" &&
    typeof value.eventDate === "string" &&
    typeof value.location === "string" &&
    typeof value.guestCount === "number" &&
    Number.isSafeInteger(value.guestCount) &&
    typeof value.note === "string" &&
    value.bookingStatus === "ACCEPTED" &&
    typeof value.createdAt === "string" &&
    isPaymentCustomer(value.customer);
}

function isStatusChange(value: unknown): value is PaymentStatusChange {
  return isRecord(value) &&
    isPaymentStatus(value.status) &&
    typeof value.at === "string" &&
    typeof value.note === "string";
}

function isPaymentTransaction(value: unknown): value is PaymentTransaction {
  return isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.userId === "string" &&
    typeof value.bookingId === "string" &&
    typeof value.installmentId === "string" &&
    ["deposit", "second", "final", "settlement"].includes(value.installmentId) &&
    typeof value.installmentLabel === "string" &&
    typeof value.amount === "number" &&
    Number.isSafeInteger(value.amount) &&
    isPaymentMethod(value.method) &&
    typeof value.methodLabel === "string" &&
    isPaymentStatus(value.status) &&
    typeof value.reference === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.expiresAt === "string" &&
    (value.proof === null ||
      (isRecord(value.proof) &&
        typeof value.proof.fileName === "string" &&
        typeof value.proof.contentType === "string" &&
        typeof value.proof.size === "number")) &&
    (value.reviewNote === null || typeof value.reviewNote === "string") &&
    Array.isArray(value.statusHistory) &&
    value.statusHistory.every(isStatusChange);
}

function isPaymentSimulationStore(value: unknown): value is PaymentSimulationStore {
  return isRecord(value) &&
    value.version === 1 &&
    Array.isArray(value.demoBookings) &&
    value.demoBookings.every(isDemoBooking) &&
    Array.isArray(value.transactions) &&
    value.transactions.every(isPaymentTransaction);
}

export function readPaymentSimulation(): PaymentSimulationStore {
  if (typeof window === "undefined") {
    throw new Error("Data simulasi pembayaran hanya tersedia di browser.");
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null) return { ...EMPTY_STORE };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Data simulasi pembayaran tidak dapat dibaca.");
  }

  if (!isPaymentSimulationStore(parsed)) {
    throw new Error("Format data simulasi pembayaran tidak dikenali.");
  }
  return parsed;
}

export function writePaymentSimulation(store: PaymentSimulationStore) {
  if (typeof window === "undefined") {
    throw new Error("Data simulasi pembayaran hanya dapat disimpan di browser.");
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  window.dispatchEvent(new Event(PAYMENT_STORE_EVENT));
}

function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function addDaysToDate(dateValue: string, days: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) return null;
  const date = new Date(`${dateValue}T12:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function createDemoPaymentBooking(
  user: PaymentCustomer,
  now = new Date(),
): DemoPaymentBooking {
  const eventDate = new Date(now);
  eventDate.setUTCDate(eventDate.getUTCDate() + 90);

  return {
    id: createId("demo-order"),
    userId: user.id,
    source: "demo",
    packageId: "wedding-essential-jogja",
    packageName: "Wedding Essential Jogja",
    vendorName: "Selo Wedding Studio",
    packagePrice: 88_500_000,
    eventName: "Wedding Simulasi EOHub",
    eventType: "Wedding",
    eventDate: eventDate.toISOString().slice(0, 10),
    location: "Yogyakarta",
    guestCount: 350,
    note: "Pesanan contoh untuk menguji alur pembayaran. Tidak berlaku sebagai pemesanan nyata.",
    bookingStatus: "ACCEPTED",
    createdAt: now.toISOString(),
    customer: user,
  };
}

export function getPaymentInstallments(
  booking: Pick<PaymentBooking, "packagePrice" | "eventDate" | "createdAt">,
): PaymentInstallment[] {
  if (!Number.isSafeInteger(booking.packagePrice) || booking.packagePrice < 0) {
    throw new Error("Nilai paket tidak valid untuk menghitung termin.");
  }

  const deposit = Math.round(booking.packagePrice * 0.3);
  const second = Math.round(booking.packagePrice * 0.4);
  const final = booking.packagePrice - deposit - second;

  return [
    {
      id: "deposit",
      label: "Uang muka",
      percentage: 30,
      amount: deposit,
      dueLabel: "Saat pembayaran dimulai",
      dueDate: booking.createdAt.slice(0, 10),
    },
    {
      id: "second",
      label: "Termin kedua",
      percentage: 40,
      amount: second,
      dueLabel: "30 hari sebelum acara",
      dueDate: addDaysToDate(booking.eventDate, -30),
    },
    {
      id: "final",
      label: "Pelunasan",
      percentage: 30,
      amount: final,
      dueLabel: "7 hari sebelum acara",
      dueDate: addDaysToDate(booking.eventDate, -7),
    },
  ];
}

export function getPaymentMethodLabel(method: PaymentMethod) {
  if (method === "VIRTUAL_ACCOUNT") return "Virtual Account simulasi";
  if (method === "QRIS") return "QRIS simulasi";
  return "Transfer manual simulasi";
}

function getExpiryDate(now: Date) {
  return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
}

function appendStatus(
  transaction: PaymentTransaction,
  status: PaymentStatus,
  note: string,
  now: Date,
): PaymentTransaction {
  return {
    ...transaction,
    status,
    statusHistory: [
      ...transaction.statusHistory,
      { status, at: now.toISOString(), note },
    ],
  };
}

export function createOrReusePaymentTransaction({
  store,
  booking,
  installmentId,
  installmentLabel,
  amount,
  method,
  now = new Date(),
}: {
  store: PaymentSimulationStore;
  booking: PaymentBooking;
  installmentId: PaymentInstallmentId;
  installmentLabel: string;
  amount: number;
  method: PaymentMethod;
  now?: Date;
}) {
  if (booking.bookingStatus !== "ACCEPTED") {
    throw new Error("Pembayaran hanya tersedia setelah vendor menerima pesanan.");
  }
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("Jumlah pembayaran tidak valid.");
  }
  if (amount > booking.packagePrice) {
    throw new Error("Jumlah pembayaran melebihi nilai pesanan.");
  }

  let hasExpired = false;
  const activeStore = {
    ...store,
    transactions: store.transactions.map((transaction) => {
      if (
        transaction.bookingId !== booking.id ||
        transaction.userId !== booking.userId ||
        transaction.status !== "PENDING" ||
        new Date(transaction.expiresAt) > now
      ) {
        return transaction;
      }
      hasExpired = true;
      return appendStatus(
        transaction,
        "EXPIRED",
        "Instruksi kedaluwarsa saat checkout dibuka kembali.",
        now,
      );
    }),
  };
  const checkedStore = hasExpired ? activeStore : store;

  const underReview = checkedStore.transactions.some((transaction) =>
    transaction.bookingId === booking.id &&
    transaction.userId === booking.userId &&
    transaction.status === "UNDER_REVIEW"
  );
  if (underReview) {
    throw new Error("Bukti pembayaran sedang ditinjau sebelum transaksi baru dapat dibuat.");
  }

  const existing = checkedStore.transactions.find((transaction) =>
    transaction.bookingId === booking.id &&
    transaction.userId === booking.userId &&
    transaction.status === "PENDING"
  );
  if (existing) {
    const updated = {
      ...existing,
      installmentId,
      installmentLabel,
      amount,
      method,
      methodLabel: getPaymentMethodLabel(method),
    };
    const nextStore = {
      ...checkedStore,
      transactions: checkedStore.transactions.map((transaction) =>
        transaction.id === existing.id ? updated : transaction
      ),
    };
    return { store: nextStore, transaction: updated };
  }

  const reference = `SIM-${crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
  const transaction: PaymentTransaction = {
    id: createId("sim-txn"),
    userId: booking.userId,
    bookingId: booking.id,
    installmentId,
    installmentLabel,
    amount,
    method,
    methodLabel: getPaymentMethodLabel(method),
    status: "PENDING",
    reference,
    createdAt: now.toISOString(),
    expiresAt: getExpiryDate(now),
    proof: null,
    reviewNote: null,
    statusHistory: [
      {
        status: "PENDING",
        at: now.toISOString(),
        note: "Instruksi pembayaran simulasi dibuat.",
      },
    ],
  };
  const nextStore = {
    ...checkedStore,
    transactions: [transaction, ...checkedStore.transactions],
  };
  return { store: nextStore, transaction };
}

export function updatePaymentTransactionStatus({
  store,
  transactionId,
  userId,
  status,
  note,
  now = new Date(),
}: {
  store: PaymentSimulationStore;
  transactionId: string;
  userId: string;
  status: "PAID" | "FAILED" | "EXPIRED";
  note: string;
  now?: Date;
}) {
  const current = store.transactions.find((transaction) =>
    transaction.id === transactionId && transaction.userId === userId
  );
  if (!current) throw new Error("Transaksi tidak ditemukan.");
  if (current.status !== "PENDING") {
    throw new Error("Transaksi ini tidak lagi menunggu pembayaran.");
  }

  const updated = appendStatus(current, status, note, now);
  return {
    store: {
      ...store,
      transactions: store.transactions.map((transaction) =>
        transaction.id === transactionId ? updated : transaction
      ),
    },
    transaction: updated,
  };
}

export function submitManualPaymentProof({
  store,
  transactionId,
  userId,
  proof,
  now = new Date(),
}: {
  store: PaymentSimulationStore;
  transactionId: string;
  userId: string;
  proof: PaymentProofMetadata;
  now?: Date;
}) {
  const current = store.transactions.find((transaction) =>
    transaction.id === transactionId && transaction.userId === userId
  );
  if (!current || current.method !== "MANUAL_TRANSFER") {
    throw new Error("Transaksi transfer manual tidak ditemukan.");
  }
  if (current.status !== "PENDING") {
    throw new Error("Transaksi ini tidak lagi menunggu bukti pembayaran.");
  }

  const updated = {
    ...appendStatus(
      current,
      "UNDER_REVIEW",
      "Bukti pembayaran simulasi dikirim untuk ditinjau admin.",
      now,
    ),
    proof,
  };
  return {
    store: {
      ...store,
      transactions: store.transactions.map((transaction) =>
        transaction.id === transactionId ? updated : transaction
      ),
    },
    transaction: updated,
  };
}

export function reviewManualPayment({
  store,
  transactionId,
  status,
  note,
  now = new Date(),
}: {
  store: PaymentSimulationStore;
  transactionId: string;
  status: "PAID" | "REJECTED";
  note: string;
  now?: Date;
}) {
  const current = store.transactions.find((transaction) =>
    transaction.id === transactionId
  );
  if (!current || current.method !== "MANUAL_TRANSFER" || current.status !== "UNDER_REVIEW") {
    throw new Error("Transaksi tidak lagi berada dalam antrean verifikasi.");
  }

  const updated = {
    ...appendStatus(current, status, note, now),
    reviewNote: note,
  };
  return {
    store: {
      ...store,
      transactions: store.transactions.map((transaction) =>
        transaction.id === transactionId ? updated : transaction
      ),
    },
    transaction: updated,
  };
}

export function getTransactionTotal(
  transactions: PaymentTransaction[],
  bookingId: string,
  userId: string,
  status: PaymentStatus,
) {
  return transactions
    .filter((transaction) =>
      transaction.bookingId === bookingId &&
      transaction.userId === userId &&
      transaction.status === status
    )
    .reduce((sum, transaction) => sum + transaction.amount, 0);
}
