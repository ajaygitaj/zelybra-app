import { z } from 'zod';

export const packageFiltersSchema = z.object({
  celebration_type: z.string().optional(),
  guest_count: z.coerce.number().optional(),
  tier: z.enum(['essential', 'premium', 'grand']).optional(),
});

export type PackageFilters = z.infer<typeof packageFiltersSchema>;

export const createPackageSchema = z.object({
  name: z.string().min(1),
  celebrationType: z.string().min(1),
  tier: z.enum(['essential', 'premium', 'grand']),
  basePrice: z.coerce.number().int().positive(),
  guestRangeMin: z.coerce.number().int().min(0).optional(),
  guestRangeMax: z.coerce.number().int().min(1).optional(),
  description: z.string().optional(),
  shortDescription: z.string().optional(),
  coverImage: z.string().url().optional(),
  services: z.array(z.unknown()).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
});

export type CreatePackageInput = z.infer<typeof createPackageSchema>;
