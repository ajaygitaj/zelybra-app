/**
 * Package Controller — public package browsing routes.
 *
 * Routes handled:
 *   GET /api/packages
 *   GET /api/packages/[slug]
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
import { packageFiltersSchema } from '@/backend/validators/package.validator';
import { listPackages, getPackageBySlug } from './package.service';

export const PackageController = {
  async list(req: NextRequest) {
    try {
      const { searchParams } = new URL(req.url);
      const parsed = packageFiltersSchema.safeParse(Object.fromEntries(searchParams));
      if (!parsed.success) return ApiResponse.error('Invalid filters', 400);
      const result = await listPackages(parsed.data);
      return ApiResponse.ok({ packages: result });
    } catch (err) {
      console.error('[GET /api/packages]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async getBySlug(_req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
    try {
      const { slug } = await ctx.params;
      const pkg = await getPackageBySlug(slug);
      if (!pkg) return ApiResponse.error('Package not found', 404);
      return ApiResponse.ok({ package: pkg });
    } catch (err) {
      console.error('[GET /api/packages/[slug]]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },
};
