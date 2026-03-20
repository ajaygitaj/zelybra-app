export interface FeaturedVendor {
  id: string;
  businessName: string;
  category: string;
  city: string;
  logoUrl?: string;
  isFeatured: boolean;
  featuredRank?: number;
  avgRating?: number;
}
