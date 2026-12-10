import { NextResponse } from 'next/server';
import { getCurrentUserWithProfile } from '@/server/services/auth.service';
import {
  createPackageOrderReview,
  listVendorPackageReviews,
  replyToPackageReview,
} from '@/server/services/package-order.service';

function errorResponse(error: unknown, message: string) {
  console.error('Package review request failed:', error);
  return NextResponse.json({ ok: false, error: message }, { status: 500 });
}

export async function createPackageOrderReviewResponse(
  request: Request,
  orderId: string,
) {
  try {
    const user = await getCurrentUserWithProfile();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: 'Silakan masuk untuk mengirim ulasan.' },
        { status: 401 },
      );
    }
    if (user.role !== 'USER') {
      return NextResponse.json(
        { ok: false, error: 'Ulasan hanya tersedia untuk akun client.' },
        { status: 403 },
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json(
        { ok: false, error: 'Data ulasan tidak valid.' },
        { status: 400 },
      );
    }

    const input = body as Record<string, unknown>;
    const rating = input.rating;
    const review = typeof input.review === 'string' ? input.review.trim() : '';
    if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { ok: false, error: 'Pilih rating dari 1 sampai 5 bintang.' },
        { status: 400 },
      );
    }
    if (review.length < 20 || review.length > 1000) {
      return NextResponse.json(
        { ok: false, error: 'Ulasan harus berisi 20–1.000 karakter.' },
        { status: 400 },
      );
    }

    const savedReview = await createPackageOrderReview(user.id, orderId, rating, review);
    if (!savedReview) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Pesanan belum memenuhi syarat ulasan atau sudah pernah diulas.',
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        review: {
          id: savedReview.id,
          orderId: savedReview.orderId,
          rating: savedReview.rating,
          review: savedReview.body,
          vendorReply: savedReview.vendorReply,
          createdAt: savedReview.createdAt.toISOString(),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return errorResponse(error, 'Ulasan gagal disimpan.');
  }
}

export async function getVendorPackageReviewsResponse() {
  try {
    const user = await getCurrentUserWithProfile();
    if (!user || user.role !== 'VENDOR' || !user.businessProfile) {
      return NextResponse.json(
        { ok: false, error: 'Akses vendor diperlukan.' },
        { status: 403 },
      );
    }

    const result = await listVendorPackageReviews(user.businessProfile.id);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return errorResponse(error, 'Ulasan vendor gagal dimuat.');
  }
}

export async function replyToPackageReviewResponse(
  request: Request,
  reviewId: string,
) {
  try {
    const user = await getCurrentUserWithProfile();
    if (!user || user.role !== 'VENDOR' || !user.businessProfile) {
      return NextResponse.json(
        { ok: false, error: 'Akses vendor diperlukan.' },
        { status: 403 },
      );
    }

    const body = await request.json().catch(() => null);
    const reply = body && typeof body === 'object' && !Array.isArray(body)
      && typeof (body as Record<string, unknown>).reply === 'string'
      ? ((body as Record<string, string>).reply).trim()
      : '';
    if (reply.length < 2 || reply.length > 1000) {
      return NextResponse.json(
        { ok: false, error: 'Balasan harus berisi 2–1.000 karakter.' },
        { status: 400 },
      );
    }

    const savedReply = await replyToPackageReview(
      user.businessProfile.id,
      reviewId,
      reply,
    );
    if (!savedReply) {
      return NextResponse.json(
        { ok: false, error: 'Ulasan tidak ditemukan untuk vendor ini.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      ok: true,
      reply: savedReply.vendorReply,
      repliedAt: savedReply.vendorRepliedAt?.toISOString() ?? null,
    });
  } catch (error) {
    return errorResponse(error, 'Balasan ulasan gagal disimpan.');
  }
}
