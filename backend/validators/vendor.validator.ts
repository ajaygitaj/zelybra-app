import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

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
  sort_by: z.enum(['relevance', 'price_asc', 'price_desc', 'rating', 'bookings']).default('relevance'),
  ...paginationSchema.shape,
});

export type VendorFilters = z.infer<typeof vendorFiltersSchema>;

export const availabilityQuerySchema = z.object({
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2024).max(2030),
});

export const vendorReviewsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
