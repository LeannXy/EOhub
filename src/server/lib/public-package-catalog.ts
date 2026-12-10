import type { CatalogPackage } from '@/components/pages/packages/catalog-data';
import { catalogPackages } from '@/components/pages/packages/catalog-data';
import type { PublicVendorPackage } from '@/types/vendor-package';
import { getPublicVendorPackageById } from '@/server/services/vendor-package.service';

export async function getCatalogPackage(slug: string): Promise<CatalogPackage | null> {
  const demoPackage = catalogPackages.find((item) => item.slug === slug);
  if (demoPackage) return demoPackage;

  const databasePackage = await getPublicVendorPackageById(slug);
  return databasePackage ? toCatalogPackage(databasePackage) : null;
}

export function toCatalogPackage(item: PublicVendorPackage): CatalogPackage {
  const images = [item.thumbnailUrl, ...item.supportingImageUrls].filter(
    (image): image is string => Boolean(image),
  );
  if (images.length === 0) images.push('/images/packages/package-recommended.jpg');

  const initials = item.vendorName
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'EO';

  return {
    slug: item.id,
    isOrderable: item.accountType === 'VENDOR',
    name: item.name,
    category: item.category,
    vendor: item.vendorName,
    vendorUsername: item.vendorUsername,
    location: item.city || 'Lokasi belum diatur',
    price: item.price,
    guests: { min: 1, max: item.capacity },
    guestCapacityLabel: `Hingga ${item.capacity.toLocaleString('id-ID')} tamu`,
    duration: '',
    rating: item.averageRating ?? 0,
    reviewCount: item.reviewCount ?? 0,
    description: item.description,
    images,
    inclusions: [
      ...item.contents,
      ...item.partnerPackages.map((partnerPackage) =>
        `${partnerPackage.name} dari ${partnerPackage.businessName} · Rp${partnerPackage.price.toLocaleString('id-ID')}`,
      ),
    ],
    specifications: [
      `Harga dasar vendor: Rp${item.basePrice.toLocaleString('id-ID')}`,
      `DP gabungan: Rp${item.depositAmount.toLocaleString('id-ID')}`,
      ...item.partnerPackages.map((partnerPackage) =>
        `Paket partner ${partnerPackage.businessName}: ${partnerPackage.depositPercentage}% DP`,
      ),
      `Kapasitas hingga ${item.capacity.toLocaleString('id-ID')} tamu`,
      `Kategori layanan: ${item.category}`,
      `Lokasi vendor: ${item.city || 'Belum diatur'}`,
    ],
    services: [item.category],
    vendorDescription: '',
    vendorInitials: initials,
    reviews: (item.reviews ?? []).map((review) => ({
      name: review.customerName,
      rating: review.rating,
      date: new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(review.createdAt)),
      createdAt: review.createdAt,
      comment: review.review,
      vendorReply: review.vendorReply,
      status: 'PUBLISHED',
      verifiedPurchase: true,
    })),
    vendorVerified: true,
  };
}
