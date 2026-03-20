export interface VendorProfile {
  id: string;
  businessName: string;
  slug: string;
  category: string;
  city: string;
  description?: string;
  phone?: string;
  email?: string;
  website?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  portfolioImages?: string[];
  minPrice?: number;
  maxPrice?: number;
  minGuests?: number;
  maxGuests?: number;
  trustTier: 'new' | 'verified' | 'curated';
  verificationStatus: 'pending' | 'approved' | 'rejected';
}
