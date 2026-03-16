export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, vendorProfiles } from '@/db';
import { and, eq } from 'drizzle-orm';

export const revalidate = 300;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;

    const vendor = await db.query.vendorProfiles.findFirst({
      where: and(
        eq(vendorProfiles.slug, slug),
        eq(vendorProfiles.verificationStatus, 'approved'),
      ),
      with: {
        services: {
          where: (s, { eq: eqFn }) => eqFn(s.isActive, true),
        },
        reviews: {
          with: {
            user: { columns: { fullName: true, avatarUrl: true } },
          },
          orderBy: (r, { desc: descFn }) => [descFn(r.createdAt)],
        },
      },
    });

    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found' }, { status: 404 });
    }

    const avgRating =
      vendor.reviews.length > 0
        ? vendor.reviews.reduce((s, r) => s + r.rating, 0) / vendor.reviews.length
        : null;

    return NextResponse.json({
      vendor: {
        ...vendor,
        avg_rating: avgRating ? Math.round(avgRating * 10) / 10 : null,
        review_count: vendor.reviews.length,
      },
    });
  } catch (err) {
    console.error('[GET /api/vendors/[slug]]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
