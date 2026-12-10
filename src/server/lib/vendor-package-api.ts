import { NextResponse } from 'next/server';
import { getCurrentUserWithProfile } from '@/server/services/auth.service';
import {
  createVendorPackage,
  deleteVendorPackage,
  getVendorPackage,
  listVendorPackages,
  updateVendorPackage,
  validateVendorPackageInput,
  VendorPackageValidationError,
} from '@/server/services/vendor-package.service';
import type { VendorPackageInput } from '@/types/vendor-package';
import {
  deletePackageImageKeys,
  packageImageKey,
  uploadPackageImage,
} from './vendor-package-media';

const MAX_REQUEST_SIZE = 46 * 1024 * 1024;

async function getPackageOwnerProfile() {
  const user = await getCurrentUserWithProfile();
  if (!user || (user.role !== 'VENDOR' && user.role !== 'PARTNER') || !user.businessProfile) return null;
  return user.businessProfile;
}

function errorResponse(error: unknown) {
  if (error instanceof VendorPackageValidationError) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }
  if (error instanceof Error && /unggahan foto belum dikonfigurasi/i.test(error.message)) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 503 });
  }
  if (error instanceof Error && /foto harus|isi file tidak sesuai/i.test(error.message)) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }
  console.error('Vendor package request failed:', error);
  return NextResponse.json({ ok: false, error: 'Permintaan paket gagal diproses.' }, { status: 500 });
}

function getUploadFiles(formData: FormData, field: string) {
  return formData.getAll(field).filter((entry): entry is File => entry instanceof File && entry.size > 0);
}

async function readPackageForm(request: Request, profileId: string) {
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > MAX_REQUEST_SIZE) throw new VendorPackageValidationError('Total unggahan foto maksimal 46 MB.');

  const formData = await request.formData();
  const payload = formData.get('payload');
  if (typeof payload !== 'string') throw new VendorPackageValidationError('Data paket tidak ditemukan.');

  let raw: unknown;
  try {
    raw = JSON.parse(payload);
  } catch {
    throw new VendorPackageValidationError('Data paket tidak valid.');
  }

  const input = validateVendorPackageInput(raw);
  const thumbnails = getUploadFiles(formData, 'thumbnail');
  const supportingFiles = getUploadFiles(formData, 'supportingImages');
  if (thumbnails.length > 1 || supportingFiles.length > 8) {
    throw new VendorPackageValidationError('Pilih maksimal satu thumbnail dan 8 foto pendukung.');
  }
  if (!input.thumbnailUrl && thumbnails.length === 0) {
    throw new VendorPackageValidationError('Foto thumbnail wajib dipilih dari perangkat.');
  }

  const uploadedKeys: string[] = [];
  try {
    if (thumbnails[0]) {
      const image = await uploadPackageImage(thumbnails[0], profileId);
      uploadedKeys.push(image.key);
      input.thumbnailUrl = image.imageUrl;
    }

    if (supportingFiles.length) {
      for (const file of supportingFiles) {
        const image = await uploadPackageImage(file, profileId);
        uploadedKeys.push(image.key);
        input.supportingImageUrls.push(image.imageUrl);
      }
    }

    return { input, uploadedKeys };
  } catch (error) {
    await removeUploadedKeys(uploadedKeys);
    throw error;
  }
}

function imageKeys(input: VendorPackageInput) {
  return [input.thumbnailUrl, ...input.supportingImageUrls]
    .filter((url): url is string => Boolean(url))
    .map(packageImageKey)
    .filter((key): key is string => Boolean(key));
}

async function removeUploadedKeys(keys: string[]) {
  try {
    await deletePackageImageKeys(keys);
  } catch (error) {
    console.error('Could not clean up vendor package images:', error);
  }
}

export async function getVendorPackagesResponse() {
  try {
    const profile = await getPackageOwnerProfile();
    if (!profile) return NextResponse.json({ ok: false, error: 'Akses vendor atau partner diperlukan.' }, { status: 403 });
    const packages = await listVendorPackages(profile.id);
    return NextResponse.json({ ok: true, packages });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function createVendorPackageResponse(request: Request) {
  let uploadedKeys: string[] = [];
  try {
    const profile = await getPackageOwnerProfile();
    if (!profile) return NextResponse.json({ ok: false, error: 'Akses vendor atau partner diperlukan.' }, { status: 403 });
    const { input, uploadedKeys: keys } = await readPackageForm(request, profile.id);
    uploadedKeys = keys;
    const created = await createVendorPackage(profile.id, input);
    return NextResponse.json({ ok: true, package: created }, { status: 201 });
  } catch (error) {
    await removeUploadedKeys(uploadedKeys);
    return errorResponse(error);
  }
}

export async function updateVendorPackageResponse(request: Request, id: string) {
  let uploadedKeys: string[] = [];
  try {
    const profile = await getPackageOwnerProfile();
    if (!profile) return NextResponse.json({ ok: false, error: 'Akses vendor atau partner diperlukan.' }, { status: 403 });
    const existing = await getVendorPackage(profile.id, id);
    if (!existing) return NextResponse.json({ ok: false, error: 'Paket tidak ditemukan.' }, { status: 404 });

    const { input, uploadedKeys: keys } = await readPackageForm(request, profile.id);
    uploadedKeys = keys;
    const updated = await updateVendorPackage(profile.id, id, input);
    if (!updated) {
      await removeUploadedKeys(uploadedKeys);
      return NextResponse.json({ ok: false, error: 'Paket tidak ditemukan.' }, { status: 404 });
    }

    const retainedKeys = new Set(imageKeys(input));
    const removedKeys = [existing.thumbnailUrl, ...existing.supportingImageUrls]
      .filter((url): url is string => Boolean(url))
      .map(packageImageKey)
      .filter((key): key is string => key !== null && !retainedKeys.has(key));
    await removeUploadedKeys(removedKeys);
    return NextResponse.json({ ok: true, package: updated });
  } catch (error) {
    await removeUploadedKeys(uploadedKeys);
    return errorResponse(error);
  }
}

export async function deleteVendorPackageResponse(id: string) {
  try {
    const profile = await getPackageOwnerProfile();
    if (!profile) return NextResponse.json({ ok: false, error: 'Akses vendor atau partner diperlukan.' }, { status: 403 });
    const existing = await getVendorPackage(profile.id, id);
    if (!existing) return NextResponse.json({ ok: false, error: 'Paket tidak ditemukan.' }, { status: 404 });

    const deleted = await deleteVendorPackage(profile.id, id);
    if (!deleted) return NextResponse.json({ ok: false, error: 'Paket tidak ditemukan.' }, { status: 404 });
    const keys = [existing.thumbnailUrl, ...existing.supportingImageUrls]
      .filter((url): url is string => Boolean(url))
      .map(packageImageKey)
      .filter((key): key is string => Boolean(key));
    await removeUploadedKeys(keys);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
