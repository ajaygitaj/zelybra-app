import { Hono } from 'hono';
import { auth } from '@/backend/config/auth.config';
import { createBookingSchema, updateBookingSchema } from '@/backend/validators/booking.validator';
import {
  listBookingsForUser, createNewBooking, canAccessBooking, updateExistingBooking,
} from '@/backend/modules/bookings/booking.service';
import { getVendorProfileByUserId } from '@/backend/modules/bookings/booking.repository';
import type { SessionUser } from '@/backend/types/auth.types';

export const bookingRoutes = new Hono();

// GET /api/bookings
bookingRoutes.get('/', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: 'Unauthorized' }, 401);

    const userId = session.user.id;
    const role = (session.user as SessionUser).role ?? 'user';

    let vendorId: string | undefined;
    if (role === 'vendor') {
      const vp = await getVendorProfileByUserId(userId);
      vendorId = vp?.id;
    }

    const result = await listBookingsForUser(userId, role, vendorId);
    return c.json({ bookings: result });
  } catch (err) {
    console.error('[GET /api/bookings]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// POST /api/bookings
bookingRoutes.post('/', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: 'Unauthorized' }, 401);

    const body = await c.req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid booking data', details: parsed.error.flatten() }, 400);

    const result = await createNewBooking(session.user.id, parsed.data);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 409 | 500);
    return c.json(result, 201);
  } catch (err) {
    console.error('[POST /api/bookings]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET /api/bookings/:id
bookingRoutes.get('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: 'Unauthorized' }, 401);

    const userId = session.user.id;
    const role = (session.user as SessionUser).role ?? 'user';

    const { allowed, booking } = await canAccessBooking(id, userId, role);
    if (!booking) return c.json({ error: 'Booking not found' }, 404);
    if (!allowed) return c.json({ error: 'Forbidden' }, 403);

    return c.json({ booking });
  } catch (err) {
    console.error('[GET /api/bookings/:id]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// PATCH /api/bookings/:id
bookingRoutes.patch('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: 'Unauthorized' }, 401);

    const body = await c.req.json();
    const parsed = updateBookingSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid data', details: parsed.error.flatten() }, 400);

    const userId = session.user.id;
    const role = (session.user as SessionUser).role ?? 'user';

    const result = await updateExistingBooking(id, userId, role, parsed.data);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 403 | 404 | 500);
    return c.json(result);
  } catch (err) {
    console.error('[PATCH /api/bookings/:id]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
