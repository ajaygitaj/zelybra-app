import { NextRequest, NextResponse } from 'next/server';
import { db, vendorProfiles, reviews } from '@/db';
import { eq, desc } from 'drizzle-orm';
import { z } from 'zod';

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);

    const parsed = querySchema.safeParse(Object.fromEntries(searchParams));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid query' }, { status: 400 });
    }

    const { page, limit } = parsed.data;
    const offset = (page - 1) * limit;

    const vendor = await db.query.vendorProfiles.findFirst({
      where: eq(vendorProfiles.slug, slug),
      columns: { id: true },
    });

    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found' }, { status: 404 });
    }

    const vendorReviews = await db.query.reviews.findMany({
      where: eq(reviews.vendorId, vendor.id),
      with: {
        user: { columns: { fullName: true, avatarUrl: true } },
      },
      columns: {
        id: true, rating: true, title: true, comment: true,
        isVerified: true, createdAt: true,
      },
      orderBy: [desc(reviews.createdAt)],
      limit,
      offset,
    });

    // Total count
    const allReviews = await db
      .select({ id: reviews.id })
      .from(reviews)
      .where(eq(reviews.vendorId, vendor.id));

    const total = allReviews.length;

    return NextResponse.json({
      reviews: vendorReviews,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('[GET /api/vendors/[slug]/reviews]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
