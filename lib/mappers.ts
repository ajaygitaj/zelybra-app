/**
 * Mappers: convert DB/API response types → frontend Vendor/Package types
 * Keeps API snake_case separate from frontend camelCase types.
 */

import type { VendorSummary } from '@/hooks/useVendors';
import type { VendorDetail } from '@/hooks/useVendor';
import type { DbPackage } from '@/hooks/usePackages';
import { Vendor, VendorVerificationStatus, Package, CelebrationType } from '../types';

function formatRupees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${Math.round(amount / 1000)}K`;
  if (amount > 0) return `₹${amount}`;
  return 'Price on request';
}

export function toVendor(v: VendorSummary | VendorDetail): Vendor {
  const minPrice = 'min_price' in v ? v.min_price : 0;
  const maxPrice = ('max_price' in v ? v.max_price : null) ?? null;
  const priceStr = minPrice === 0 && !maxPrice
    ? 'Price on request'
    : maxPrice
      ? `${formatRupees(minPrice)} - ${formatRupees(maxPrice)}`
      : `${formatRupees(minPrice)}+`;

  const tierMap: Record<string, Vendor['trustTier']> = {
    curated: 'Curated',
    verified: 'Verified',
    new: 'Community',
  };

  // VendorDetail has cities array; VendorSummary also has cities array
  const cities = 'cities' in v ? v.cities : [];
  const city = cities[0] ?? '';

  const categories = 'category' in v ? v.category : [];
  const category = categories[0] ?? '';

  return {
    id: v.id,
    slug: v.slug,
    name: v.business_name,
    category,
    city,
    rating: v.avg_rating ?? 0,
    reviewsCount: v.review_count,
    completedBookings: 0,
    price: priceStr,
    image: v.cover_image ?? 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600',
    gallery: v.gallery_images ?? [],
    isPremium: v.trust_tier === 'curated',
    isVerified: v.trust_tier !== 'new',
    verificationStatus: v.trust_tier === 'new'
      ? VendorVerificationStatus.Pending
      : VendorVerificationStatus.Approved,
    trustTier: tierMap[v.trust_tier] ?? 'Community',
    description: 'description' in v && v.description ? v.description : '',
    isFeatured: 'is_featured' in v ? v.is_featured : false,
    featuredRank: 'featured_rank' in v ? (v.featured_rank ?? undefined) : undefined,
  };
}

export function toPackage(p: DbPackage): Package {
  return {
    id: p.id,
    name: p.name,
    celebrationType: p.celebration_type as CelebrationType,
    description: p.description ?? p.short_description ?? '',
    includedServices: (p.services ?? []).map((s, i) => ({
      id: `${p.id}-svc-${i}`,
      name: s.description,
      category: s.category,
      included: s.is_required,
    })),
    guestSuitability: [],
    priceRange: { min: p.base_price, max: p.base_price },
    image: p.cover_image ?? 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600',
    isPopular: p.tier === 'premium',
  };
}
