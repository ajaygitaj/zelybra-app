/**
 * Vendor Service — business logic for the public vendor discovery layer.
 */
import { findVendors, findVendorBySlug, findVendorReviews } from './vendor.repository';
import type { VendorFilters } from '@/backend/validators/vendor.validator';

/** Compute average rating from a reviews array */
function calcAvgRating(reviews: { rating: number }[]): number | null {
  if (!reviews.length) return null;
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  return Math.round(avg * 10) / 10;
}

export async function listVendors(filters: VendorFilters) {
  const { data, total } = await findVendors(filters);

  const vendors = data
    .filter((v) => v.services.length > 0)
    .map(({ reviews: vReviews, services: vServices, ...rest }) => ({
      id: rest.id,
      slug: rest.slug,
      business_name: rest.businessName,
      category: rest.category,
      cities: rest.cities,
      description: rest.description ?? null,
      trust_tier: rest.trustTier,
      is_featured: rest.isFeatured,
      featured_rank: rest.featuredRank ?? null,
      cover_image: rest.coverImage ?? vServices.find((s) => s.imageUrl)?.imageUrl ?? null,
      gallery_images: rest.galleryImages ?? [],
      min_price: rest.minPrice,
      max_price: rest.maxPrice ?? null,
      contact_phone: rest.contactPhone ?? null,
      whatsapp_number: rest.whatsappNumber ?? null,
      metadata: (rest.metadata as Record<string, unknown>) ?? {},
      avg_rating: calcAvgRating(vReviews),
      review_count: vReviews.length,
    }));

  return {
    vendors,
    pagination: {
      total,
      page: filters.page,
      limit: filters.limit,
      pages: Math.ceil(total / filters.limit),
    },
  };
}

export async function getVendorDetail(slug: string) {
  const vendor = await findVendorBySlug(slug);
  if (!vendor) return null;

  const v = vendor;
  return {
    id: v.id,
    user_id: v.userId,
    business_name: v.businessName,
    slug: v.slug,
    category: v.category,
    cities: v.cities,
    description: v.description ?? null,
    trust_tier: v.trustTier,
    verification_status: v.verificationStatus,
    is_featured: v.isFeatured,
    featured_rank: v.featuredRank ?? null,
    cover_image: v.coverImage ?? v.services.find((s) => s.imageUrl)?.imageUrl ?? null,
    gallery_images: v.galleryImages ?? [],
    min_price: v.minPrice,
    max_price: v.maxPrice ?? null,
    contact_phone: v.contactPhone ?? null,
    contact_email: v.contactEmail ?? null,
    whatsapp_number: v.whatsappNumber ?? null,
    social_links: (v.socialLinks as Record<string, string>) ?? {},
    metadata: (v.metadata as Record<string, unknown>) ?? {},
    vendor_services: v.services.map((s) => ({
      id: s.id,
      vendor_id: s.vendorId,
      service_name: s.serviceName,
      description: s.description ?? null,
      base_price: s.basePrice,
      price_per_guest: s.pricePerGuest ?? null,
      guest_slabs: s.guestSlabs ?? null,
      inclusions: (s.inclusions as string[]) ?? [],
      exclusions: (s.exclusions as string[]) ?? [],
      is_active: s.isActive,
      image_url: s.imageUrl ?? null,
      category: s.category ?? '',
      city: s.city ?? '',
    })),
    reviews: v.reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title ?? null,
      comment: r.comment,
      is_verified: r.isVerified,
      created_at: r.createdAt.toISOString(),
      users: r.user ? { full_name: r.user.fullName, avatar_url: r.user.avatarUrl ?? null } : null,
    })),
    avg_rating: calcAvgRating(v.reviews),
    review_count: v.reviews.length,
  };
}

export async function getVendorReviews(slug: string, page: number, limit: number) {
  const { reviews: schema } = await import('@/db/schema');
  const vendorIdResult = await (await import('./vendor.repository')).findVendorIdBySlug(slug);
  if (!vendorIdResult) return null;
  return findVendorReviews(vendorIdResult, page, limit);
}
