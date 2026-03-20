// ============================================
// CELEBRATION TYPES - Core Event Categories
// ============================================
export enum CelebrationType {
  Birthday = 'birthday',
  Wedding = 'wedding',
  Anniversary = 'anniversary',
  BabyShower = 'baby_shower',
  Graduation = 'graduation',
  Engagement = 'engagement',
  Housewarming = 'housewarming',
  CorporateFarewell = 'corporate_farewell',
  Other = 'other'
}

export const CELEBRATION_LABELS: Record<CelebrationType, string> = {
  [CelebrationType.Birthday]: 'Birthday Party',
  [CelebrationType.Wedding]: 'Wedding Celebration',
  [CelebrationType.Anniversary]: 'Anniversary',
  [CelebrationType.BabyShower]: 'Baby Shower',
  [CelebrationType.Graduation]: 'Graduation Party',
  [CelebrationType.Engagement]: 'Engagement Ceremony',
  [CelebrationType.Housewarming]: 'Housewarming',
  [CelebrationType.CorporateFarewell]: 'Corporate Farewell',
  [CelebrationType.Other]: 'Other Celebration'
};

// ============================================
// USER & AUTHENTICATION
// ============================================
export interface User {
  id: string;
  name: string;
  phone: string;           // Primary contact (mandatory)
  email?: string;          // Optional
  city: string;            // Mandatory
  avatar?: string;
  role: UserRole;
  createdAt: string;
  onboardingComplete?: boolean;
}

export enum UserRole {
  User = 'user',
  Vendor = 'vendor',
  Admin = 'admin'
}

// ============================================
// ONBOARDING & EVENT INTENT
// ============================================
export interface OnboardingData {
  celebrationType: CelebrationType;
  city: string;
  eventDate?: string;
  guestRange: GuestRange;
  budgetRange: BudgetRange;
  preferences?: EventPreferences;
}

export type GuestRange = '< 50' | '50-100' | '100-200' | '200-300' | '300+';
export type BudgetRange = '₹10K-25K' | '₹25K-50K' | '₹50K-1L' | '₹1L-3L' | '₹3L+';

export interface EventPreferences {
  venue?: 'indoor' | 'outdoor' | 'both';
  theme?: string;
  notes?: string;
}

// ============================================
// PACKAGES & SERVICES
// ============================================
export interface Package {
  id: string;
  name: string;
  celebrationType: CelebrationType;
  description: string;
  includedServices: PackageService[];
  guestSuitability: GuestRange[];
  priceRange: {
    min: number;
    max: number;
  };
  image: string;
  isPopular?: boolean;
  matchScore?: number;
}

export interface PackageService {
  id: string;
  name: string;
  category: string;
  included: boolean;
  price?: number;
  vendorId?: string;
}

// ============================================
// VENDOR & VERIFICATION
// ============================================
export interface Vendor {
  id: string;
  name: string;
  category: string;
  city: string;
  rating: number;
  reviewsCount: number;
  completedBookings: number;
  price: string;
  image: string;
  gallery?: string[];
  isPremium: boolean;
  isVerified: boolean;
  verificationStatus: VendorVerificationStatus;
  trustTier: 'Curated' | 'Verified' | 'Community';
  description: string;
  address?: string;
  services?: string[];
  reviews?: Review[];
  capacity?: string;
  matchScore?: number;
  valueScore?: number;
  responseTime?: string;
  responseSLA?: number; // in hours
  pricingSlabs?: PricingSlab[];
  whatsIncluded?: string[];
  whatsExcluded?: string[];
  celebrationTypes?: CelebrationType[];
  // Zelybra Choice - Featured/Sponsored vendor fields
  isFeatured?: boolean;
  featuredRank?: number; // Lower = higher priority in display
  slug?: string;
}

export enum VendorVerificationStatus {
  Pending = 'pending',
  UnderReview = 'under_review',
  Approved = 'approved',
  Rejected = 'rejected',
  Suspended = 'suspended'
}

export interface PricingSlab {
  label: string;
  price: string;
  includes: string[];
}

// ============================================
// BOOKING & TOKEN SYSTEM
// ============================================
export interface Booking {
  id: string;
  userId: string;
  vendorId: string;
  vendorName: string;
  vendorImage: string;
  packageId?: string;
  celebrationType: CelebrationType;
  eventDate: string;
  guestCount: string;
  status: BookingStatus;
  timeline: BookingTimelineEvent[];
  token: BookingToken;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

export enum BookingStatus {
  TokenPaid = 'token_paid',
  VendorConfirmed = 'vendor_confirmed',
  FinalPaymentPending = 'final_payment_pending',
  EventDay = 'event_day',
  Completed = 'completed',
  Cancelled = 'cancelled',
  Disputed = 'disputed'
}

export interface BookingToken {
  amount: number;
  percentage: number; // typically 10-20%
  paidAt?: string;
  transactionId?: string;
  lockedDate: string;
  lockedVendorId: string;
  lockedPackageId?: string;
  cancellationTerms: string;
}

export interface BookingTimelineEvent {
  status: BookingStatus;
  timestamp: string;
  note?: string;
}

// ============================================
// MESSAGING
// ============================================
export interface Message {
  id: string;
  bookingId: string;
  senderId: string;
  senderRole: UserRole;
  type: MessageType;
  content: string;
  timestamp: string;
  isRead: boolean;
}

export enum MessageType {
  ConfirmTiming = 'confirm_timing',
  ConfirmInclusions = 'confirm_inclusions',
  FinalPriceConfirmation = 'final_price_confirmation',
  GeneralQuery = 'general_query',
  SystemNotification = 'system_notification'
}

export interface MessageThread {
  bookingId: string;
  messages: Message[];
  vendorResponseTime?: number; // in minutes
  lastActivity: string;
}

// ============================================
// REVIEWS & TRUST
// ============================================
export interface Review {
  id: string;
  bookingId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  vendorId: string;
  rating: number;
  comment: string;
  celebrationType: CelebrationType;
  eventDate: string;
  createdAt: string;
  isVerified: boolean;
  helpfulCount: number;
}

// ============================================
// NAVIGATION & PAGES
// ============================================
export enum Page {
  Home = 'home',
  Vendors = 'vendors',
  Planning = 'planning',
  Inspiration = 'inspiration',
  LiveEvents = 'live_events',
  VendorDetail = 'vendor_detail',
  Favorites = 'favorites',
  Profile = 'profile',
  Bookings = 'bookings',
  Compare = 'compare',
  Onboarding = 'onboarding',
  PlanningSnapshot = 'planning_snapshot',
  Packages = 'packages',
  VendorCuration = 'vendor_curation',
  VendorCurationSummary = 'vendor_curation_summary',
  BookingConfirmation = 'booking_confirmation',
  Payment = 'payment', // Payment page for token amount
  Messaging = 'messaging',
  Admin = 'admin'
}

// ============================================
// SEARCH & FILTERS
// ============================================
export interface SearchFilters {
  celebrationType?: CelebrationType;
  category?: string;
  city?: string;
  guests?: string;
  budget?: string;
  style?: string;
  featured?: boolean; // Filter for featured/premium vendors only
}

// ============================================
// LEGACY SUPPORT (for gradual migration)
// ============================================
export interface ServiceCategory {
  value: string;
  icon?: string;
  image?: string;
}

export interface City {
  value: string;
}

export interface RealWedding {
  id: string;
  couple: string;
  city: string;
  image: string;
  vendorCount: number;
  budgetRange?: string;
  vendorsUsed?: string[];
}

export interface PlatformFeature {
  feature_name: string;
  description: string;
  icon?: string;
}

export interface FeaturedExperience {
  id: string;
  title: string;
  description: string;
  icon: string;
  filters: Partial<SearchFilters>;
}

export interface PlanningTask {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'todo' | 'done';
  priority: 'high' | 'medium' | 'low';
  deadlineMonthsOut: number;
  recommendedVendorIds?: string[];
  ctaText?: string;
}

// Legacy types for backwards compatibility during migration
export type WeddingStage = 'Just engaged' | '6-12 months' | '3-6 months' | 'Last minute';
export type WeddingPriority = 'Aesthetic' | 'Photography' | 'Smooth planning' | 'Budget control' | 'Premium experience';
export type WeddingStyle = 'Minimal' | 'Royal' | 'Modern' | 'Traditional' | 'Destination';

export interface BudgetSplit {
  category: string;
  percentage: number;
  estimatedAmount: number;
}