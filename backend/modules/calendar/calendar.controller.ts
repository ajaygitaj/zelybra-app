/**
 * Calendar Controller — availability routes.
 *
 * Routes handled:
 *   GET /api/vendors/[slug]/availability  (public)
 *   GET /api/vendor/availability          (vendor-auth)
 *   POST /api/vendor/availability         (vendor-auth)
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
import { availabilityQuerySchema } from '@/backend/validators/vendor.validator';
import { getPublicAvailability, setVendorAvailability, getVendorAvailabilityRange } from './calendar.service';
import type { VendorAuthContext } from '@/backend/types/auth.types';
import { z } from 'zod';

export const CalendarController = {
  // GET /api/vendors/[slug]/availability
  async getPublic(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
    try {
      const { slug } = await ctx.params;
      const { searchParams } = new URL(req.url);

      const parsed = availabilityQuerySchema.safeParse({
        month: searchParams.get('month') ?? new Date().getMonth() + 1,
        year: searchParams.get('year') ?? new Date().getFullYear(),
      });
      if (!parsed.success) return ApiResponse.error('Invalid month/year', 400);

      const result = await getPublicAvailability(slug, parsed.data.month, parsed.data.year);
      if (!result) return ApiResponse.error('Vendor not found', 404);

      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[GET /api/vendors/[slug]/availability]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // GET /api/vendor/availability
  async getForVendor(req: NextRequest, ctx: VendorAuthContext) {
    try {
      const rows = await getVendorAvailabilityRange(ctx.vendorId);
      return ApiResponse.ok(rows);
    } catch (err) {
      console.error('[GET /api/vendor/availability]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // POST /api/vendor/availability
  async setForVendor(req: NextRequest, ctx: VendorAuthContext) {
    try {
      const body = await req.json();
      const { date, status } = body as { date: string; status: string };

      if (!date || !status) return ApiResponse.error('date and status are required', 400);
      if (!['available', 'blocked'].includes(status)) {
        return ApiResponse.error('status must be available or blocked', 400);
      }

      const result = await setVendorAvailability(ctx.vendorId, date, status as 'available' | 'blocked');
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[POST /api/vendor/availability]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },
};
