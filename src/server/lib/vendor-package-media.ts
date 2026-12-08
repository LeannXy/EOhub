import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { access, mkdir, unlink, writeFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { dirname, relative, resolve, sep } from 'node:path';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const;

let client: S3Client | null = null;

function isLocalStorage() {
  return process.env.NODE_ENV !== 'production';
}

function localFilePath(key: string) {
  if (!key.startsWith('vendor-packages/')) throw new Error('Invalid package image key.');
  const root = resolve(process.env.EOHUB_UPLOAD_DIR || '.data/uploads');
  const path = resolve(root, key);
  const pathFromRoot = relative(root, path);
  if (!pathFromRoot || pathFromRoot.startsWith('..') || pathFromRoot.includes(sep + '..')) {
    throw new Error('Invalid package image path.');
  }
  return path;
}

function getStorage() {
  const { S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;
  if (!S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    throw new Error('Penyimpanan gambar produksi belum dikonfigurasi.');
  }

  client ??= new S3Client({
    endpoint: S3_ENDPOINT,
    region: process.env.S3_REGION || 'auto',
    forcePathStyle: true,
    credentials: {
      accessKeyId: S3_ACCESS_KEY_ID,
      secretAccessKey: S3_SECRET_ACCESS_KEY,
    },
  });

  return { client, bucket: S3_BUCKET };
}

async function hasValidImageSignature(file: File, extension: string) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (extension === 'jpg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (extension === 'png') {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  }
  return bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
}

export function isUploadedPackageImageUrl(value: string) {
  return value.startsWith('/api/vendor/package-media/vendor-packages/');
}

export function packageImageKey(value: string) {
  if (!isUploadedPackageImageUrl(value)) return null;
  const encodedKey = value.slice('/api/vendor/package-media/'.length);
  try {
    const key = encodedKey.split('/').map(decodeURIComponent).join('/');
    return key.startsWith('vendor-packages/') ? key : null;
  } catch {
    return null;
  }
}

export async function uploadPackageImage(file: File, businessProfileId: string) {
  if (!(file.type in IMAGE_TYPES) || file.size === 0 || file.size > MAX_IMAGE_SIZE) {
    throw new Error('Foto harus JPG, PNG, atau WebP dan maksimal 5 MB.');
  }

  const extension = IMAGE_TYPES[file.type as keyof typeof IMAGE_TYPES];
  if (!(await hasValidImageSignature(file, extension))) {
    throw new Error('Isi file tidak sesuai format gambar yang dipilih.');
  }

  const key = `vendor-packages/${businessProfileId}/${randomUUID()}.${extension}`;
  if (isLocalStorage()) {
    const path = localFilePath(key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, Buffer.from(await file.arrayBuffer()), { flag: 'wx' });
  } else {
    const storage = getStorage();
    await storage.client.send(new PutObjectCommand({
      Bucket: storage.bucket,
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type,
      CacheControl: 'public, max-age=31536000, immutable',
    }));
  }

  const imageUrl = `/api/vendor/package-media/${key.split('/').map(encodeURIComponent).join('/')}`;
  return { key, imageUrl };
}

export async function deletePackageImageKeys(keys: string[]) {
  if (keys.length === 0) return;
  if (isLocalStorage()) {
    await Promise.allSettled(keys.map((key) => unlink(localFilePath(key))));
    return;
  }
  const storage = getStorage();
  await Promise.allSettled(keys.map((Key) => storage.client.send(
    new DeleteObjectCommand({ Bucket: storage.bucket, Key }),
  )));
}

export async function readPackageImage(key: string) {
  if (!key.startsWith('vendor-packages/')) return null;
  const extension = key.split('.').pop()?.toLowerCase();
  const contentType = extension === 'jpg' ? 'image/jpeg'
    : extension === 'png' ? 'image/png'
      : extension === 'webp' ? 'image/webp' : null;
  if (!contentType) return null;

  if (isLocalStorage()) {
    const path = localFilePath(key);
    try {
      await access(path);
    } catch {
      return null;
    }
    const stream = Readable.toWeb(createReadStream(path)) as ReadableStream<Uint8Array>;
    return { Body: { transformToWebStream: () => stream }, ContentType: contentType };
  }

  const storage = getStorage();
  return storage.client.send(new GetObjectCommand({ Bucket: storage.bucket, Key: key }));
}
