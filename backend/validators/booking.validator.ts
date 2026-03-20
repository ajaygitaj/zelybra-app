import { z } from 'zod';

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
  status: z.enum([
    'draft', 'vendor_selection', 'pending_payment', 'token_paid',
    'confirmed', 'event_day', 'completed', 'cancelled', 'disputed',
  ]).optional(),
  special_requests: z.string().max(1000).optional(),
});

export type UpdateBookingInput = z.infer<typeof updateBookingSchema>;
