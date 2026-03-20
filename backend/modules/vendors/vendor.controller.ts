/**
 * Vendor Controller — HTTP request/response layer for public vendor API.
 *
 * Routes handled:
 *   GET /api/vendors
 *   GET /api/vendors/[slug]
 *   GET /api/vendors/[slug]/reviews
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
import { vendorFiltersSchema, vendorReviewsQuerySchema } from '@/backend/validators/vendor.validator';
import { listVendors, getVendorDetail } from './vendor.service';
import { findVendorIdBySlug, findVendorReviews } from './vendor.repository';

export const VendorController = {
  async list(req: NextRequest) {
    try {
      const { searchParams } = new URL(req.url);
      const parsed = vendorFiltersSchema.safeParse(Object.fromEntries(searchParams));
      if (!parsed.success) {
        return ApiResponse.validationError('Invalid query parameters', parsed.error.flatten());
      }
      const result = await listVendors(parsed.data);
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[GET /api/vendors]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async getBySlug(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
    try {
      const { slug } = await ctx.params;
      const vendor = await getVendorDetail(slug);
      if (!vendor) return ApiResponse.error('Vendor not found', 404);
      return ApiResponse.ok({ vendor });
    } catch (err) {
      console.error('[GET /api/vendors/[slug]]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async getReviews(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
    try {
      const { slug } = await ctx.params;
      const { searchParams } = new URL(req.url);

      const parsed = vendorReviewsQuerySchema.safeParse(Object.fromEntries(searchParams));
      if (!parsed.success) return ApiResponse.error('Invalid query', 400);

      const { page, limit } = parsed.data;

      const vendorId = await findVendorIdBySlug(slug);
      if (!vendorId) return ApiResponse.error('Vendor not found', 404);

      const result = await findVendorReviews(vendorId, page, limit);
      return ApiResponse.ok({
        reviews: result.reviews,
        pagination: { total: result.total, page, limit, pages: Math.ceil(result.total / limit) },
      });
    } catch (err) {
      console.error('[GET /api/vendors/[slug]/reviews]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },
};
