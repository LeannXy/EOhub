export type SavedPackage = {
  id: string;
  name: string;
  category: string;
  vendorName: string;
  price: number;
  imageUrl: string;
  href: string;
  bookingHref?: string;
};

export type SavedPackageList = "favorites";

const STORAGE_PREFIX = "eohub:saved-packages";
export const SAVED_PACKAGES_CHANGED_EVENT = "eohub:saved-packages-changed";

function storageKey(userId: string, list: SavedPackageList) {
  return `${STORAGE_PREFIX}:${userId}:${list}`;
}

function isSavedPackage(value: unknown): value is SavedPackage {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.category === "string" &&
    typeof item.vendorName === "string" &&
    typeof item.price === "number" &&
    typeof item.imageUrl === "string" &&
    typeof item.href === "string" &&
    (item.bookingHref === undefined || typeof item.bookingHref === "string")
  );
}

export function readSavedPackages(
  userId: string,
  list: SavedPackageList,
): SavedPackage[] {
  const value = window.localStorage.getItem(storageKey(userId, list));
  if (value === null) return [];

  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed) || !parsed.every(isSavedPackage)) {
    throw new Error("Data paket tersimpan tidak valid.");
  }
  return parsed;
}

function writeSavedPackages(
  userId: string,
  list: SavedPackageList,
  packages: SavedPackage[],
) {
  window.localStorage.setItem(storageKey(userId, list), JSON.stringify(packages));
  window.dispatchEvent(
    new CustomEvent(SAVED_PACKAGES_CHANGED_EVENT, { detail: { userId } }),
  );
}

export function toggleSavedPackage(
  userId: string,
  list: SavedPackageList,
  item: SavedPackage,
): SavedPackage[] {
  const current = readSavedPackages(userId, list);
  const exists = current.some((savedItem) => savedItem.id === item.id);
  const updated = exists
    ? current.filter((savedItem) => savedItem.id !== item.id)
    : [...current, item];
  writeSavedPackages(userId, list, updated);
  return updated;
}

export function removeSavedPackage(
  userId: string,
  list: SavedPackageList,
  packageId: string,
): SavedPackage[] {
  const updated = readSavedPackages(userId, list).filter(
    (item) => item.id !== packageId,
  );
  writeSavedPackages(userId, list, updated);
  return updated;
}
