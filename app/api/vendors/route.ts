import { NextRequest, NextResponse } from 'next/server';
import { db, vendorProfiles } from '@/db';
import { eq, ilike, and, gte, lte, arrayContains, desc, asc } from 'drizzle-orm';
import { vendorFiltersSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const parseResult = vendorFiltersSchema.safeParse(
      Object.fromEntries(searchParams.entries()),
    );

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: parseResult.error.flatten() },
        { status: 400 },
      );
    }

    const {
      city,
      category,
      min_price,
      max_price,
      trust_tier,
      is_featured,
      search,
      sort_by,
      page,
      limit,
    } = parseResult.data;

    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions = [eq(vendorProfiles.verificationStatus, 'approved')];

    if (city) conditions.push(arrayContains(vendorProfiles.cities, [city]));
    if (category) conditions.push(arrayContains(vendorProfiles.category, [category]));
    if (trust_tier) conditions.push(eq(vendorProfiles.trustTier, trust_tier));
    if (is_featured !== undefined) conditions.push(eq(vendorProfiles.isFeatured, is_featured));
    if (min_price !== undefined) conditions.push(gte(vendorProfiles.minPrice, min_price));
    if (max_price !== undefined) conditions.push(lte(vendorProfiles.minPrice, max_price));
    if (search) conditions.push(ilike(vendorProfiles.businessName, `%${search}%`));

    const where = and(...conditions);

    const order =
      sort_by === 'price_asc'
        ? [asc(vendorProfiles.minPrice)]
        : sort_by === 'price_desc'
          ? [desc(vendorProfiles.minPrice)]
          : [desc(vendorProfiles.isFeatured), asc(vendorProfiles.featuredRank)];

    // Fetch vendors with reviews for rating computation
    const data = await db.query.vendorProfiles.findMany({
      where,
      with: { reviews: { columns: { rating: true } } },
      columns: {
        id: true, businessName: true, slug: true, category: true, cities: true,
        description: true, trustTier: true, isFeatured: true, featuredRank: true,
        coverImage: true, galleryImages: true, minPrice: true, maxPrice: true,
        contactPhone: true, whatsappNumber: true, metadata: true,
      },
      orderBy: order,
      limit,
      offset,
    });

    // Count total for pagination
    const countResult = await db
      .select({ id: vendorProfiles.id })
      .from(vendorProfiles)
      .where(where);

    const total = countResult.length;

    const vendors = data.map(({ reviews: vReviews, ...rest }) => {
      const avg =
        vReviews.length > 0
          ? vReviews.reduce((s, r) => s + r.rating, 0) / vReviews.length
          : null;
      return {
        ...rest,
        avg_rating: avg ? Math.round(avg * 10) / 10 : null,
        review_count: vReviews.length,
      };
    });

    return NextResponse.json({
      vendors,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('[GET /api/vendors]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
