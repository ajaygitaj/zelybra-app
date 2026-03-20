/** Vendor module TypeScript types */

export interface VendorSummary {
  id: string;
  slug: string;
  business_name: string;
  category: string[];
  cities: string[];
  description: string | null;
  trust_tier: string;
  is_featured: boolean;
  featured_rank: number | null;
  cover_image: string | null;
  gallery_images: string[];
  min_price: number;
  max_price: number | null;
  avg_rating: number | null;
  review_count: number;
}
