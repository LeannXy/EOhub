import { prisma } from '@/server/lib/prisma';
import type { VendorPackageInput } from '@/types/vendor-package';

export class VendorPackageValidationError extends Error {}

const MAX_NAME_LENGTH = 100;
const MAX_CATEGORY_LENGTH = 80;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_CONTENT_ITEMS = 30;
const MAX_SUPPORTING_IMAGES = 8;

function isPackageImageUrl(value: string) {
  return value.length <= 2048 && value.startsWith('/api/vendor/package-media/vendor-packages/');
}

export function validateVendorPackageInput(value: unknown): VendorPackageInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new VendorPackageValidationError('Data paket tidak valid.');
  }

  const input = value as Record<string, unknown>;
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const category = typeof input.category === 'string' ? input.category.trim() : '';
  const description = typeof input.description === 'string' ? input.description.trim() : '';
  const price = typeof input.price === 'number' ? input.price : Number(input.price);
  const contents = Array.isArray(input.contents)
    ? input.contents.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean)
    : [];
  const supportingImageUrls = Array.isArray(input.supportingImageUrls)
    ? input.supportingImageUrls.filter((url): url is string => typeof url === 'string').map((url) => url.trim()).filter(Boolean)
    : [];
  const thumbnailUrl = input.thumbnailUrl === null || input.thumbnailUrl === ''
    ? null
    : typeof input.thumbnailUrl === 'string' ? input.thumbnailUrl.trim() : null;

  if (name.length < 2 || name.length > MAX_NAME_LENGTH) {
    throw new VendorPackageValidationError(`Nama paket wajib diisi (2-${MAX_NAME_LENGTH} karakter).`);
  }
  if (category.length < 2 || category.length > MAX_CATEGORY_LENGTH) {
    throw new VendorPackageValidationError(`Kategori paket wajib diisi (2-${MAX_CATEGORY_LENGTH} karakter).`);
  }
  if (!Number.isSafeInteger(price) || price < 0 || price > 2_147_483_647) {
    throw new VendorPackageValidationError('Harga paket harus berupa angka rupiah yang valid.');
  }
  if (contents.length > MAX_CONTENT_ITEMS || contents.some((item) => item.length > 120)) {
    throw new VendorPackageValidationError(`Isi paket maksimal ${MAX_CONTENT_ITEMS} item, masing-masing maksimal 120 karakter.`);
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    throw new VendorPackageValidationError(`Deskripsi maksimal ${MAX_DESCRIPTION_LENGTH} karakter.`);
  }
  if ((thumbnailUrl && !isPackageImageUrl(thumbnailUrl)) || supportingImageUrls.length > MAX_SUPPORTING_IMAGES || supportingImageUrls.some((url) => !isPackageImageUrl(url))) {
    throw new VendorPackageValidationError('Foto harus dipilih dari perangkat. Maksimal 8 foto pendukung.');
  }

  return {
    name,
    category,
    contents,
    description,
    price,
    thumbnailUrl,
    supportingImageUrls,
    ...(typeof input.isActive === 'boolean' ? { isActive: input.isActive } : {}),
  };
}

export async function listVendorPackages(businessProfileId: string) {
  return prisma.vendorPackage.findMany({
    where: { businessProfileId },
    orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
    take: 100,
  });
}

export async function getVendorPackage(businessProfileId: string, id: string) {
  return prisma.vendorPackage.findFirst({ where: { id, businessProfileId } });
}

export async function createVendorPackage(businessProfileId: string, input: VendorPackageInput) {
  return prisma.vendorPackage.create({
    data: {
      businessProfileId,
      name: input.name,
      category: input.category,
      contents: input.contents,
      description: input.description,
      price: input.price,
      thumbnailUrl: input.thumbnailUrl,
      supportingImageUrls: input.supportingImageUrls,
      ...(typeof input.isActive === 'boolean' ? { isActive: input.isActive } : {}),
    },
  });
}

export async function updateVendorPackage(
  businessProfileId: string,
  id: string,
  input: VendorPackageInput,
) {
  const result = await prisma.vendorPackage.updateMany({
    where: { id, businessProfileId },
    data: {
      name: input.name,
      category: input.category,
      contents: input.contents,
      description: input.description,
      price: input.price,
      thumbnailUrl: input.thumbnailUrl,
      supportingImageUrls: input.supportingImageUrls,
      ...(typeof input.isActive === 'boolean' ? { isActive: input.isActive } : {}),
    },
  });
  if (!result.count) return null;
  return prisma.vendorPackage.findFirst({ where: { id, businessProfileId } });
}

export async function deleteVendorPackage(businessProfileId: string, id: string) {
  const result = await prisma.vendorPackage.deleteMany({ where: { id, businessProfileId } });
  return result.count > 0;
}
