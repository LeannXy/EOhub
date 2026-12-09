export type LocalReview = {
  id: string;
  eventName: string;
  rating: number;
  review: string;
  createdAt: string;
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
        typeof item.review === "string" &&
        typeof item.createdAt === "string",
    )
  ) {
    throw new Error("Format riwayat ulasan lokal tidak valid.");
  }

  return parsed as LocalReview[];
}

export function saveLocalReview(userId: string, review: LocalReview): void {
  const reviews = readLocalReviews(userId);
  window.localStorage.setItem(
    storageKey(userId),
    JSON.stringify([review, ...reviews]),
  );
}
