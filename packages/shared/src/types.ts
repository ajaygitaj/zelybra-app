/** Shared domain types for Zelybra — used by frontend and backend. */

export type CelebrationType =
  | 'wedding'
  | 'birthday'
  | 'anniversary'
  | 'baby_shower'
  | 'graduation'
  | 'engagement'
  | 'housewarming'
  | 'corporate_farewell'
  | 'other';

export type UserRole = 'user' | 'vendor' | 'admin';
export type GuestRange = '<50' | '50-100' | '100-200' | '200-500' | '500+';
export type BudgetRange = '<50k' | '50k-1L' | '1L-3L' | '3L-5L' | '5L+';
export type BookingStatus =
  | 'draft'
  | 'pending_token'
  | 'token_paid'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';
export type VendorVerificationStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type MessageType =
  | 'confirm_timing'
  | 'confirm_inclusions'
  | 'final_price_confirmation'
  | 'general_query'
  | 'system';
export type Page = 'home' | 'services' | 'inspiration' | 'planning' | 'profile';

export interface User {
  id: string;
  phone: string;
  email?: string;
  fullName?: string;
  city?: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface Vendor {
  id: string;
  name: string;
  slug: string;
  category: string[];
  cities: string[];
  description?: string;
  trustTier: string;
  isFeatured: boolean;
  minPrice: number;
  maxPrice?: number;
  avgRating?: number;
  reviewCount: number;
  coverImage?: string;
  galleryImages: string[];
}

export interface Booking {
  id: string;
  userId: string;
  status: BookingStatus;
  celebrationType?: CelebrationType;
  eventDate?: string;
  guestCount?: number;
  totalAmount?: number;
  tokenAmount?: number;
  createdAt: string;
}

export interface Package {
  id: string;
  name: string;
  slug: string;
  celebrationType: CelebrationType;
  guestRange?: GuestRange;
  budgetRange?: BudgetRange;
  services: string[];
  minPrice?: number;
  maxPrice?: number;
}

export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'vendor' | 'system';
  content: string;
  type: MessageType;
  createdAt: string;
}

export interface Review {
  id: string;
  vendorId: string;
  userId: string;
  bookingId: string;
  rating: number;
  title?: string;
  comment: string;
  isVerified: boolean;
  createdAt: string;
}

export interface SearchFilters {
  celebrationType?: CelebrationType;
  category?: string;
  city?: string;
  minBudget?: number;
  maxBudget?: number;
  isFeatured?: boolean;
  q?: string;
}
