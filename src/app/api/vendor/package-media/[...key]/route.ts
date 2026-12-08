import { NextResponse } from 'next/server';
import { readPackageImage } from '@/server/lib/vendor-package-media';

type RouteContext = { params: Promise<{ key: string[] }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { key: segments } = await params;
  const key = segments.join('/');
  if (!key.startsWith('vendor-packages/')) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  try {
    const image = await readPackageImage(key);
    if (!image?.Body) return NextResponse.json({ ok: false }, { status: 404 });
    const contentType = image.ContentType;
    if (!contentType || !['image/jpeg', 'image/png', 'image/webp'].includes(contentType)) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    return new NextResponse(image.Body.transformToWebStream(), {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Disposition': 'inline',
      },
    });
  } catch (error) {
    if (error instanceof Error && /belum dikonfigurasi/i.test(error.message)) {
      return NextResponse.json({ ok: false }, { status: 503 });
    }
    return NextResponse.json({ ok: false }, { status: 404 });
  }
}
