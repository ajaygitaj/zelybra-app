/**
 * Booking Controller — booking CRUD routes.
 *
 * Routes handled:
 *   GET  /api/bookings
 *   POST /api/bookings
 *   GET  /api/bookings/[id]
 *   PATCH /api/bookings/[id]
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
import { auth } from '@/backend/config/auth.config';
import { createBookingSchema, updateBookingSchema } from '@/backend/validators/booking.validator';
import {
  listBookingsForUser, createNewBooking, canAccessBooking, updateExistingBooking,
} from './booking.service';
import { getVendorProfileByUserId } from './booking.repository';
import type { SessionUser } from '@/backend/types/auth.types';

async function getSession(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  return session ?? null;
}

export const BookingController = {
  async list(req: NextRequest) {
    try {
      const session = await getSession(req);
      if (!session) return ApiResponse.error('Unauthorized', 401);

      const userId = session.user.id;
      const role = (session.user as SessionUser).role ?? 'user';

      let vendorId: string | undefined;
      if (role === 'vendor') {
        const vp = await getVendorProfileByUserId(userId);
        vendorId = vp?.id;
      }

      const result = await listBookingsForUser(userId, role, vendorId);
      return ApiResponse.ok({ bookings: result });
    } catch (err) {
      console.error('[GET /api/bookings]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async create(req: NextRequest) {
    try {
      const session = await getSession(req);
      if (!session) return ApiResponse.error('Unauthorized', 401);

      const body = await req.json();
      const parsed = createBookingSchema.safeParse(body);
      if (!parsed.success) {
        return ApiResponse.validationError('Invalid booking data', parsed.error.flatten());
      }

      const result = await createNewBooking(session.user.id, parsed.data);
      if ('error' in result) {
        return ApiResponse.error(result.error!, result.statusCode);
      }
      return ApiResponse.ok(result, 201);
    } catch (err) {
      console.error('[POST /api/bookings]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async getById(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const { id } = await ctx.params;
      const session = await getSession(req);
      if (!session) return ApiResponse.error('Unauthorized', 401);

      const userId = session.user.id;
      const role = (session.user as SessionUser).role ?? 'user';

      const { allowed, booking } = await canAccessBooking(id, userId, role);
      if (!booking) return ApiResponse.error('Booking not found', 404);
      if (!allowed) return ApiResponse.error('Forbidden', 403);

      return ApiResponse.ok({ booking });
    } catch (err) {
      console.error('[GET /api/bookings/[id]]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async updateById(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const { id } = await ctx.params;
      const session = await getSession(req);
      if (!session) return ApiResponse.error('Unauthorized', 401);

      const body = await req.json();
      const parsed = updateBookingSchema.safeParse(body);
      if (!parsed.success) {
        return ApiResponse.validationError('Invalid data', parsed.error.flatten());
      }

      const userId = session.user.id;
      const role = (session.user as SessionUser).role ?? 'user';

      const result = await updateExistingBooking(id, userId, role, parsed.data);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[PATCH /api/bookings/[id]]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },
};
