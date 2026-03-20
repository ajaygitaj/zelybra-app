export type VendorVerificationStatus = 'pending' | 'approved' | 'rejected';
export type TrustTier = 'new' | 'verified' | 'curated';

export interface AdminVendor {
  id: string;
  businessName: string;
  slug: string;
  category: string;
  city: string;
  ownerName: string;
  email?: string;
  phone?: string;
  trustTier: TrustTier;
  verificationStatus: VendorVerificationStatus;
  totalBookings: number;
  avgRating?: number;
  createdAt: string;
}
