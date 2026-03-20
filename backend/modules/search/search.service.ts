/**
 * Search Service — Meilisearch + DB fallback logic.
 */
import { getMeiliClient, VENDORS_INDEX, type VendorDocument } from '@/backend/config/search.config';
import { db } from '@/db';
import { vendorProfiles } from '@/db/schema';
import { eq, and, gte, lte, arrayContains, desc, asc, count, or, ilike } from 'drizzle-orm';

export interface SearchParams {
  q: string;
  city: string;
  category: string;
  trustTier: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy: string;
  page: number;
  limit: number;
}

export async function searchVendors(params: SearchParams) {
  const { q, city, category, trustTier, minPrice, maxPrice, sortBy, page, limit } = params;
  const client = getMeiliClient();

  if (client) {
    try {
      const index = client.index<VendorDocument>(VENDORS_INDEX);
      const filters: string[] = [];
      if (city) filters.push(`cities = "${city}"`);
      if (category) filters.push(`category = "${category}"`);
      if (trustTier) filters.push(`trustTier = "${trustTier}"`);
      if (minPrice !== undefined) filters.push(`minPrice >= ${minPrice}`);
      if (maxPrice !== undefined) filters.push(`minPrice <= ${maxPrice}`);

      const sort: string[] = [];
      if (sortBy === 'price_asc') sort.push('minPrice:asc');
      else if (sortBy === 'price_desc') sort.push('minPrice:desc');
      else if (sortBy === 'rating') sort.push('avgRating:desc');
      else sort.push('isFeatured:desc');

      const result = await index.search(q, {
        filter: filters.length ? filters.join(' AND ') : undefined,
        sort: sort.length ? sort : undefined,
        limit,
        offset: (page - 1) * limit,
        attributesToRetrieve: [
          'id', 'businessName', 'slug', 'category', 'cities',
          'description', 'trustTier', 'minPrice', 'maxPrice',
          'isFeatured', 'coverImage', 'avgRating', 'reviewCount',
        ],
      });

      return {
        vendors: result.hits,
        pagination: {
          total: result.estimatedTotalHits ?? 0,
          page,
          limit,
          pages: Math.ceil((result.estimatedTotalHits ?? 0) / limit),
        },
        source: 'meilisearch',
      };
    } catch (err) {
      console.warn('[search/vendors] Meilisearch error, falling back to DB:', err);
    }
  }

  // DB fallback
  const conditions = [eq(vendorProfiles.verificationStatus, 'approved')];
  if (q) conditions.push(or(ilike(vendorProfiles.businessName, `%${q}%`), ilike(vendorProfiles.description, `%${q}%`))!);
  if (city) conditions.push(arrayContains(vendorProfiles.cities, [city]));
  if (category) conditions.push(arrayContains(vendorProfiles.category, [category]));
  if (trustTier) conditions.push(eq(vendorProfiles.trustTier, trustTier as 'new' | 'verified' | 'curated'));
  if (minPrice !== undefined) conditions.push(gte(vendorProfiles.minPrice, minPrice));
  if (maxPrice !== undefined) conditions.push(lte(vendorProfiles.minPrice, maxPrice));

  const where = and(...conditions);
  const order =
    sortBy === 'price_asc' ? [asc(vendorProfiles.minPrice)]
    : sortBy === 'price_desc' ? [desc(vendorProfiles.minPrice)]
    : [desc(vendorProfiles.isFeatured), asc(vendorProfiles.featuredRank)];

  const [data, [{ total }]] = await Promise.all([
    db.query.vendorProfiles.findMany({
      where,
      with: { reviews: { columns: { rating: true } } },
      columns: {
        id: true, businessName: true, slug: true, category: true, cities: true,
        description: true, trustTier: true, isFeatured: true, featuredRank: true,
        coverImage: true, minPrice: true, maxPrice: true,
      },
      orderBy: order,
      limit,
      offset: (page - 1) * limit,
    }),
    db.select({ total: count() }).from(vendorProfiles).where(where),
  ]);

  const vendors = data.map(({ reviews: vReviews, ...rest }) => {
    const avg = vReviews.length ? vReviews.reduce((s, r) => s + r.rating, 0) / vReviews.length : null;
    return { ...rest, avgRating: avg ? Math.round(avg * 10) / 10 : null, reviewCount: vReviews.length };
  });

  return {
    vendors,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    source: 'db',
  };
}
