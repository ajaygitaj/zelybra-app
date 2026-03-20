import { z } from 'zod';

export const updateVendorSchema = z.object({
  verificationStatus: z.enum(['pending', 'under_review', 'approved', 'rejected']).optional(),
  trustTier: z.enum(['new', 'verified', 'curated']).optional(),
  isFeatured: z.boolean().optional(),
  featuredRank: z.number().int().optional(),
  rejectionReason: z.string().optional(),
});

export const updateFeaturedSchema = z.object({
  updates: z.array(z.object({
    id: z.string().uuid(),
    featuredRank: z.number().int(),
    isFeatured: z.boolean(),
  })).min(1),
});

export const updateUserRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(['user', 'vendor', 'admin']),
});

export const updateAdminProfileSchema = z.object({
  fullName: z.string().min(2),
});
