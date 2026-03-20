/**
 * Vendor Repository — all Drizzle queries for vendorProfiles.
 * No business logic; only DB interactions.
 */
import { db } from '@/db';
import { vendorProfiles, vendorServices, reviews } from '@/db/schema';
import * as schema from '@/db/schema';
import { eq, ilike, or, and, gte, lte, arrayContains, desc, asc, count } from 'drizzle-orm';
import type { VendorFilters } from '@/backend/validators/vendor.validator';

export async function findVendors(filters: VendorFilters) {
  const {
    city, category, trust_tier, is_featured, min_price, max_price, search,
    sort_by, page, limit,
  } = filters;
  const offset = (page - 1) * limit;

  const conditions = [eq(vendorProfiles.verificationStatus, 'approved')];
  if (city) conditions.push(arrayContains(vendorProfiles.cities, [city]));
  if (category) conditions.push(arrayContains(vendorProfiles.category, [category]));
  if (trust_tier) conditions.push(eq(vendorProfiles.trustTier, trust_tier));
  if (is_featured !== undefined) conditions.push(eq(vendorProfiles.isFeatured, is_featured));
  if (min_price !== undefined) conditions.push(gte(vendorProfiles.minPrice, min_price));
  if (max_price !== undefined) conditions.push(lte(vendorProfiles.minPrice, max_price));
  if (search) {
    conditions.push(or(
      ilike(vendorProfiles.businessName, `%${search}%`),
      ilike(vendorProfiles.description, `%${search}%`),
    )!);
  }

  const where = and(...conditions);
  const order =
    sort_by === 'price_asc' ? [asc(vendorProfiles.minPrice)]
    : sort_by === 'price_desc' ? [desc(vendorProfiles.minPrice)]
    : [desc(vendorProfiles.isFeatured), asc(vendorProfiles.featuredRank)];

  const [data, [{ total }]] = await Promise.all([
    db.query.vendorProfiles.findMany({
      where,
      with: {
        reviews: { columns: { rating: true } },
        services: {
          where: eq(schema.vendorServices.isActive, true),
          columns: { id: true, imageUrl: true },
        },
      },
      columns: {
        id: true, businessName: true, slug: true, category: true, cities: true,
        description: true, trustTier: true, isFeatured: true, featuredRank: true,
        coverImage: true, galleryImages: true, minPrice: true, maxPrice: true,
        contactPhone: true, whatsappNumber: true, metadata: true,
      },
      orderBy: order,
      limit,
      offset,
    }),
    db.select({ total: count() }).from(vendorProfiles).where(where),
  ]);

  return { data, total };
}

export async function findVendorBySlug(slug: string) {
  return db.query.vendorProfiles.findFirst({
    where: and(eq(vendorProfiles.slug, slug), eq(vendorProfiles.verificationStatus, 'approved')),
    with: {
      services: { where: (s, { eq: eqFn }) => eqFn(s.isActive, true) },
      reviews: {
        with: { user: { columns: { fullName: true, avatarUrl: true } } },
        orderBy: (r, { desc: descFn }) => [descFn(r.createdAt)],
      },
    },
  });
}

export async function findVendorReviews(vendorId: string, page: number, limit: number) {
  const offset = (page - 1) * limit;
  const vendorReviews = await db.query.reviews.findMany({
    where: eq(reviews.vendorId, vendorId),
    with: { user: { columns: { fullName: true, avatarUrl: true } } },
    columns: { id: true, rating: true, title: true, comment: true, isVerified: true, createdAt: true },
    orderBy: [desc(reviews.createdAt)],
    limit,
    offset,
  });
  const all = await db.select({ id: reviews.id }).from(reviews).where(eq(reviews.vendorId, vendorId));
  return { reviews: vendorReviews, total: all.length };
}

export async function findVendorIdBySlug(slug: string) {
  const result = await db.query.vendorProfiles.findFirst({
    where: eq(vendorProfiles.slug, slug),
    columns: { id: true },
  });
  return result?.id ?? null;
}
