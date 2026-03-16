import { z } from 'zod';

// ============================================================
// COMMON
// ============================================================

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const indianPhoneSchema = z
  .string()
  .regex(/^\+91[6-9]\d{9}$/, 'Enter a valid Indian mobile number (+91XXXXXXXXXX)');

// ============================================================
// VENDORS
// ============================================================

export const vendorFiltersSchema = z.object({
  city: z.string().optional(),
  category: z.string().optional(),
  celebration_type: z.string().optional(),
  min_price: z.coerce.number().optional(),
  max_price: z.coerce.number().optional(),
  guest_count: z.coerce.number().optional(),
  trust_tier: z.enum(['new', 'verified', 'curated']).optional(),
  is_featured: z.coerce.boolean().optional(),
  search: z.string().max(100).optional(),
  sort_by: z
    .enum(['relevance', 'price_asc', 'price_desc', 'rating', 'bookings'])
    .default('relevance'),
  ...paginationSchema.shape,
});

export type VendorFilters = z.infer<typeof vendorFiltersSchema>;

// ============================================================
// PACKAGES
// ============================================================

export const packageFiltersSchema = z.object({
  celebration_type: z.string().optional(),
  guest_count: z.coerce.number().optional(),
  tier: z.enum(['essential', 'premium', 'grand']).optional(),
});

export type PackageFilters = z.infer<typeof packageFiltersSchema>;

// ============================================================
// BOOKINGS
// ============================================================

export const vendorSelectionSchema = z.object({
  vendor_id: z.string().uuid(),
  service_category: z.string().min(1),
  price: z.number().int().positive(),
});

export const createBookingSchema = z.object({
  package_id: z.string().uuid().optional(),
  event_type: z.string().min(1).max(50),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  city: z.string().min(1).max(50),
  guest_count: z.number().int().min(1).max(10000),
  vendor_selections: z.array(vendorSelectionSchema).min(1),
  special_requests: z.string().max(1000).optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const updateBookingSchema = z.object({
  status: z
    .enum([
      'draft',
      'vendor_selection',
      'pending_payment',
      'token_paid',
      'confirmed',
      'event_day',
      'completed',
      'cancelled',
      'disputed',
    ])
    .optional(),
  special_requests: z.string().max(1000).optional(),
});

// ============================================================
// PAYMENTS
// ============================================================

export const createOrderSchema = z.object({
  booking_id: z.string().uuid(),
});

export const verifyPaymentSchema = z.object({
  razorpay_payment_id: z.string(),
  razorpay_order_id: z.string(),
  razorpay_signature: z.string(),
  booking_id: z.string().uuid(),
});

export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;

// ============================================================
// USER PROFILE
// ============================================================

export const updateProfileSchema = z.object({
  full_name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  city: z.string().min(1).max(50).optional(),
  avatar_url: z.string().url().optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

// ============================================================
// AUTH
// ============================================================

export const phoneOtpSchema = z.object({
  phone: indianPhoneSchema,
});

export const verifyOtpSchema = z.object({
  phone: indianPhoneSchema,
  token: z.string().length(6, 'OTP must be 6 digits'),
});

// ============================================================
// REVIEWS
// ============================================================

export const createReviewSchema = z.object({
  booking_id: z.string().uuid(),
  vendor_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(100).optional(),
  comment: z.string().min(10).max(1000),
});
