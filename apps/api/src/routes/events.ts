import { Hono } from 'hono';
import { vendorAuth } from '@/backend/config/vendor-auth.config';
import type { SessionUser } from '@/backend/types/auth.types';
import {
  createVendorEvent,
  getVendorEvents,
  updateVendorEvent,
  getAdminEvents,
  updateAdminEventStatus,
  getPublicEvents,
  getPublicEventById,
  bookEventTicket,
} from '@/backend/modules/events/events.service';

export const eventRoutes = new Hono();

async function getVendorSession(headers: Headers, allowedRoles: Array<'admin' | 'vendor'>) {
  const session = await vendorAuth.api.getSession({ headers });
  if (!session?.user) return null;
  const role = (session.user as SessionUser).role;
  if (!allowedRoles.includes(role as 'admin' | 'vendor')) return null;
  return session.user as SessionUser;
}

// ── Public ────────────────────────────────────────────────────────────────────

// GET /api/events
eventRoutes.get('/', async (c) => {
  try {
    const city = c.req.query('city') ?? undefined;
    const placement = c.req.query('placement') as 'hero' | 'spotlight' | undefined;
    const events = await getPublicEvents({ city, placement });
    return c.json(events);
  } catch (err) {
    console.error('[GET /api/events]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET /api/events/:id
eventRoutes.get('/:id', async (c) => {
  try {
    const event = await getPublicEventById(c.req.param('id'));
    if (!event) return c.json({ error: 'Event not found' }, 404);
    return c.json(event);
  } catch (err) {
    console.error('[GET /api/events/:id]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// POST /api/events/book
eventRoutes.post('/book', async (c) => {
  try {
    let userId = '00000000-0000-0000-0000-000000000000';
    const session = await vendorAuth.api.getSession({ headers: c.req.raw.headers });
    if (session?.user) userId = session.user.id;

    const { eventId, ticketTierId, quantity } = await c.req.json();
    if (!eventId || !ticketTierId || !quantity) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const result = await bookEventTicket(userId, eventId, ticketTierId, quantity);
    if ('error' in result) return c.json({ error: result.error as string }, result.statusCode as 400 | 404 | 409 | 500);
    return c.json(result, 201);
  } catch (err) {
    console.error('[POST /api/events/book]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Vendor Portal ─────────────────────────────────────────────────────────────

// GET /api/vendor/events
eventRoutes.get('/vendor/list', async (c) => {
  try {
    const user = await getVendorSession(c.req.raw.headers, ['vendor']);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const events = await getVendorEvents(user.id);
    return c.json(events || []);
  } catch (err) {
    console.error('[GET /vendor/events]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// POST /api/vendor/events
eventRoutes.post('/vendor/create', async (c) => {
  try {
    const user = await getVendorSession(c.req.raw.headers, ['vendor', 'admin']);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const body = await c.req.json();
    const result = await createVendorEvent(user.id, body);
    if ('error' in result) return c.json({ error: result.error! }, result.statusCode as 400 | 409 | 500);
    return c.json(result, 201);
  } catch (err) {
    console.error('[POST /vendor/events]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// PATCH /api/vendor/events/:id
eventRoutes.patch('/vendor/:id', async (c) => {
  try {
    const user = await getVendorSession(c.req.raw.headers, ['vendor']);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const body = await c.req.json();
    const result = await updateVendorEvent(c.req.param('id'), user.id, body);
    if ('error' in result) return c.json({ error: result.error! }, result.statusCode as 400 | 403 | 404 | 500);
    return c.json({ success: true });
  } catch (err) {
    console.error('[PATCH /vendor/events/:id]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Admin ─────────────────────────────────────────────────────────────────────

// GET /api/admin/events
eventRoutes.get('/admin/list', async (c) => {
  try {
    const user = await getVendorSession(c.req.raw.headers, ['admin']);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const events = await getAdminEvents();
    return c.json(events || []);
  } catch (err) {
    console.error('[GET /admin/events]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// PATCH /api/admin/events/:id
eventRoutes.patch('/admin/:id', async (c) => {
  try {
    const user = await getVendorSession(c.req.raw.headers, ['admin']);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const { status, placement } = await c.req.json();
    const result = await updateAdminEventStatus(c.req.param('id'), status, placement);
    if ('error' in result) return c.json({ error: result.error! }, result.statusCode as 400 | 404 | 500);
    return c.json({ success: true });
  } catch (err) {
    console.error('[PATCH /admin/events/:id]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
