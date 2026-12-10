import {
  readPaymentSimulation,
  type PaymentBooking,
  type PaymentCustomer,
} from "./payment-simulation";

type ClientPaymentUser = PaymentCustomer;

type PackageOrderResponse = {
  id: string;
  packageName: string;
  packagePrice: number;
  vendorPackageId: string | null;
  eventName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  note: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  vendorProfile: { businessName: string };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPackageOrder(value: unknown): value is PackageOrderResponse {
  if (!isRecord(value) || !isRecord(value.vendorProfile)) return false;
  return typeof value.id === "string" &&
    typeof value.packageName === "string" &&
    typeof value.packagePrice === "number" &&
    Number.isSafeInteger(value.packagePrice) &&
    (typeof value.vendorPackageId === "string" || value.vendorPackageId === null) &&
    typeof value.eventName === "string" &&
    typeof value.eventType === "string" &&
    typeof value.eventDate === "string" &&
    typeof value.location === "string" &&
    typeof value.guestCount === "number" &&
    Number.isSafeInteger(value.guestCount) &&
    typeof value.note === "string" &&
    (value.status === "PENDING" ||
      value.status === "ACCEPTED" ||
      value.status === "REJECTED") &&
    typeof value.createdAt === "string" &&
    typeof value.vendorProfile.businessName === "string";
}

function toPaymentBooking(
  order: PackageOrderResponse,
  user: ClientPaymentUser,
): PaymentBooking {
  return {
    id: order.id,
    userId: user.id,
    source: "order",
    packageId: order.vendorPackageId,
    packageName: order.packageName,
    vendorName: order.vendorProfile.businessName,
    packagePrice: order.packagePrice,
    eventName: order.eventName,
    eventType: order.eventType,
    eventDate: order.eventDate,
    location: order.location,
    guestCount: order.guestCount,
    note: order.note,
    bookingStatus: order.status,
    createdAt: order.createdAt,
    customer: user,
  };
}

export async function loadClientPaymentOrders(user: ClientPaymentUser) {
  const response = await fetch("/api/package-orders");
  const result: unknown = await response.json();

  if (!response.ok || !isRecord(result) || result.ok !== true) {
    const message = isRecord(result) && typeof result.error === "string"
      ? result.error
      : "Daftar pesanan belum dapat dimuat.";
    throw new Error(message);
  }
  if (!Array.isArray(result.orders) || !result.orders.every(isPackageOrder)) {
    throw new Error("Data pesanan dari server tidak sesuai format.");
  }

  return result.orders.map((order) => toPaymentBooking(order, user));
}

export async function loadClientPaymentBooking(
  bookingId: string,
  user: ClientPaymentUser,
) {
  const demoBooking = readPaymentSimulation().demoBookings.find(
    (booking) => booking.id === bookingId && booking.userId === user.id,
  );
  if (demoBooking) return demoBooking;

  const orders = await loadClientPaymentOrders(user);
  return orders.find((booking) => booking.id === bookingId) ?? null;
}

export function sortPaymentBookings(bookings: PaymentBooking[]) {
  return bookings.sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );
}
