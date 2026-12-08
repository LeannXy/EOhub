import { catalogPackages } from "@/components/pages/packages/catalog-data";

export type VendorStatus = "Aktif" | "Menunggu" | "Nonaktif";

export type AdminVendor = {
  id: string;
  name: string;
  categories: string[];
  locations: string[];
  packageCount: number;
  rating: number | null;
  reviewCount: number;
  status: VendorStatus;
};

type VendorAccumulator = Omit<AdminVendor, "rating" | "status"> & {
  ratingTotal: number;
};

const vendorsByName = new Map<string, VendorAccumulator>();

for (const item of catalogPackages) {
  const existing = vendorsByName.get(item.vendor);
  if (existing) {
    if (!existing.categories.includes(item.category)) {
      existing.categories.push(item.category);
    }
    if (!existing.locations.includes(item.location)) {
      existing.locations.push(item.location);
    }
    existing.packageCount += 1;
    existing.ratingTotal += item.rating * item.reviewCount;
    existing.reviewCount += item.reviewCount;
  } else {
    vendorsByName.set(item.vendor, {
      id: item.slug,
      name: item.vendor,
      categories: [item.category],
      locations: [item.location],
      packageCount: 1,
      ratingTotal: item.rating * item.reviewCount,
      reviewCount: item.reviewCount,
    });
  }
}

export const initialVendors: AdminVendor[] = Array.from(
  vendorsByName.values(),
  ({ ratingTotal, ...vendor }) => ({
    ...vendor,
    rating: vendor.reviewCount
      ? ratingTotal / vendor.reviewCount
      : null,
    status: "Aktif",
  }),
);
