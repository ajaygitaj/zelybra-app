import { Hono } from 'hono';
import { vendorAuth } from '@/backend/config/vendor-auth.config';
import type { SessionUser } from '@/backend/types/auth.types';
import {
  getVendorProfile,
  saveVendorProfile,
  listVendorServices,
  getOneService,
  addService,
  editService,
  removeService,
  listVendorBookings,
  updateBookingStatus,
  fetchVendorStats,
  fetchVendorFinancials,
  listVendorConversations,
  getVendorConversation,
  sendVendorMessage,
  setupVendorProfile,
} from '@/backend/modules/vendor-portal/vendor-portal.service';
import { getVendorAvailabilityRange, setVendorAvailability } from '@/backend/modules/calendar/calendar.service';

export const vendorPortalRoutes = new Hono();

async function requireVendorSession(headers: Headers) {
  const session = await vendorAuth.api.getSession({ headers });
  if (!session?.user) return null;
  const role = (session.user as SessionUser).role;
  if (role !== 'vendor' && role !== 'admin') return null;
  return session.user as SessionUser;
}

// ── Profile ───────────────────────────────────────────────────────────────────

vendorPortalRoutes.get('/profile', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const profile = await getVendorProfile(user.id);
    if (!profile) return c.json({ error: 'Vendor profile not found' }, 404);
    return c.json(profile);
  } catch (err) {
    console.error('[vendor/profile] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

vendorPortalRoutes.patch('/profile', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const body = await c.req.json();
    const result = await saveVendorProfile(user.id, body);
    if (result === null) return c.json({ error: 'Vendor profile not found' }, 404);
    return c.json({ success: true });
  } catch (err) {
    console.error('[vendor/profile] PATCH:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Services ──────────────────────────────────────────────────────────────────

vendorPortalRoutes.get('/services', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const services = await listVendorServices(user.id);
    if (services === null) return c.json({ error: 'Vendor profile not found' }, 404);
    return c.json(services);
  } catch (err) {
    console.error('[vendor/services] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

vendorPortalRoutes.post('/services', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const body = await c.req.json();
    const result = await addService(user.id, body);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json({ id: result.id }, 201);
  } catch (err) {
    console.error('[vendor/services] POST:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

vendorPortalRoutes.get('/services/:id', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const service = await getOneService(c.req.param('id'), user.id);
    if (service === null) return c.json({ error: 'Service not found' }, 404);
    return c.json(service);
  } catch (err) {
    console.error('[vendor/services/:id] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

vendorPortalRoutes.patch('/services/:id', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const body = await c.req.json();
    const result = await editService(c.req.param('id'), user.id, body);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json({ success: true });
  } catch (err) {
    console.error('[vendor/services/:id] PATCH:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

vendorPortalRoutes.delete('/services/:id', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const result = await removeService(c.req.param('id'), user.id);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json({ success: true });
  } catch (err) {
    console.error('[vendor/services/:id] DELETE:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Bookings ──────────────────────────────────────────────────────────────────

vendorPortalRoutes.get('/bookings', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const bookings = await listVendorBookings(user.id);
    if (bookings === null) return c.json({ error: 'Vendor profile not found' }, 404);
    return c.json(bookings);
  } catch (err) {
    console.error('[vendor/bookings] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

vendorPortalRoutes.patch('/bookings/:id', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const { status } = await c.req.json();
    const result = await updateBookingStatus(c.req.param('id'), user.id, status);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 403 | 404 | 500);
    return c.json({ success: true });
  } catch (err) {
    console.error('[vendor/bookings/:id] PATCH:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Stats & Financials ────────────────────────────────────────────────────────

vendorPortalRoutes.get('/stats', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const stats = await fetchVendorStats(user.id);
    if (stats === null) return c.json({ error: 'Vendor profile not found' }, 404);
    return c.json(stats);
  } catch (err) {
    console.error('[vendor/stats] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

vendorPortalRoutes.get('/financials', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const financials = await fetchVendorFinancials(user.id);
    if (financials === null) return c.json({ error: 'Vendor profile not found' }, 404);
    return c.json(financials);
  } catch (err) {
    console.error('[vendor/financials] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Availability ──────────────────────────────────────────────────────────────

vendorPortalRoutes.get('/availability', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    // vendorId must be resolved from user.id
    const { db } = await import('@/db');
    const schema = await import('@/db/schema');
    const { eq } = await import('drizzle-orm');

    const profiles = await db
      .select({ id: schema.vendorProfiles.id })
      .from(schema.vendorProfiles)
      .where(eq(schema.vendorProfiles.userId, user.id))
      .limit(1);

    if (!profiles.length) return c.json({ error: 'Vendor profile not found' }, 404);

    const rows = await getVendorAvailabilityRange(profiles[0].id);
    return c.json(rows);
  } catch (err) {
    console.error('[vendor/availability] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

vendorPortalRoutes.post('/availability', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const { db } = await import('@/db');
    const schema = await import('@/db/schema');
    const { eq } = await import('drizzle-orm');

    const profiles = await db
      .select({ id: schema.vendorProfiles.id })
      .from(schema.vendorProfiles)
      .where(eq(schema.vendorProfiles.userId, user.id))
      .limit(1);

    if (!profiles.length) return c.json({ error: 'Vendor profile not found' }, 404);

    const { date, status } = await c.req.json() as { date: string; status: string };
    if (!date || !status) return c.json({ error: 'date and status are required' }, 400);
    if (!['available', 'blocked'].includes(status)) {
      return c.json({ error: 'status must be available or blocked' }, 400);
    }

    const result = await setVendorAvailability(profiles[0].id, date, status as 'available' | 'blocked');
    return c.json(result);
  } catch (err) {
    console.error('[vendor/availability] POST:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Conversations ─────────────────────────────────────────────────────────────

vendorPortalRoutes.get('/conversations', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const threads = await listVendorConversations(user.id);
    if (threads === null) return c.json({ error: 'Vendor profile not found' }, 404);
    return c.json(threads);
  } catch (err) {
    console.error('[vendor/conversations] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

vendorPortalRoutes.get('/conversations/:conversationId', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const result = await getVendorConversation(c.req.param('conversationId'), user.id);
    if ('error' in (result as object)) return c.json({ error: (result as { error: string }).error }, (result as { statusCode: number }).statusCode as 403 | 404 | 500);
    return c.json(result);
  } catch (err) {
    console.error('[vendor/conversations/:id] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

vendorPortalRoutes.post('/conversations/:conversationId', async (c) => {
  try {
    const user = await requireVendorSession(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const { content } = await c.req.json();
    const result = await sendVendorMessage(c.req.param('conversationId'), user.id, content);
    if ('error' in (result as object)) return c.json({ error: (result as { error: string }).error }, (result as { statusCode: number }).statusCode as 403 | 404 | 500);
    return c.json((result as { message: unknown }).message, 201);
  } catch (err) {
    console.error('[vendor/conversations/:id] POST:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Setup ─────────────────────────────────────────────────────────────────────

vendorPortalRoutes.post('/setup', async (c) => {
  try {
    const session = await vendorAuth.api.getSession({ headers: c.req.raw.headers });
    if (!session?.user) return c.json({ error: 'Unauthorized' }, 401);
    const body = await c.req.json();
    const result = await setupVendorProfile(session.user.id as string, session.user.email, body);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 409 | 500);
    return c.json(result);
  } catch (err) {
    console.error('[vendor/setup] POST:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
