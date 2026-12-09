export type LocalReview = {
  id: string;
  eventName: string;
  rating: number;
  review: string;
  vendorReply?: string | null;
  createdAt: string;
  orderId?: string;
  packageId?: string;
  packageName?: string;
  category?: string;
  packagePrice?: number;
  eventDate?: string;
  isSimulation?: boolean;
};

function storageKey(userId: string) {
  return `eohub:profile-reviews:${userId}`;
}

export function readLocalReviews(userId: string): LocalReview[] {
  const raw = window.localStorage.getItem(storageKey(userId));
  if (!raw) return [];

  const parsed: unknown = JSON.parse(raw);
  if (
    !Array.isArray(parsed) ||
    !parsed.every(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.eventName === "string" &&
        typeof item.rating === "number" &&
        item.rating >= 1 &&
        item.rating <= 5 &&
        typeof item.review === "string" &&
        item.review.length <= 1000 &&
        (item.vendorReply === undefined ||
          item.vendorReply === null ||
          (typeof item.vendorReply === "string" && item.vendorReply.length <= 1000)) &&
        typeof item.createdAt === "string" &&
        (item.orderId === undefined || typeof item.orderId === "string") &&
        (item.packageId === undefined || typeof item.packageId === "string") &&
        (item.packageName === undefined || typeof item.packageName === "string") &&
        (item.category === undefined || typeof item.category === "string") &&
        (item.packagePrice === undefined || typeof item.packagePrice === "number") &&
        (item.eventDate === undefined || typeof item.eventDate === "string") &&
        (item.isSimulation === undefined ||
          typeof item.isSimulation === "boolean"),
    )
  ) {
    throw new Error("Format riwayat ulasan lokal tidak valid.");
  }

  return parsed as LocalReview[];
}

export function saveLocalReview(userId: string, review: LocalReview): void {
  const reviews = readLocalReviews(userId);
  const existingIndex = review.orderId
    ? reviews.findIndex((item) => item.orderId === review.orderId)
    : -1;

  if (existingIndex >= 0) {
    reviews[existingIndex] = review;
  } else {
    reviews.unshift(review);
  }

  window.localStorage.setItem(
    storageKey(userId),
    JSON.stringify(reviews),
  );
}
