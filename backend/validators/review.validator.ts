import { z } from 'zod';

export const createReviewSchema = z.object({
  vendorId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5, 'Comment must be at least 5 characters'),
  title: z.string().max(120).optional(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
