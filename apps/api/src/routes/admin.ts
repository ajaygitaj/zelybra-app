import { Hono } from 'hono';
import { adminAuth } from '@/backend/config/admin-auth.config';
import { parsePagination } from '@/backend/utils/pagination';
import type { SessionUser } from '@/backend/types/auth.types';
import {
  listAdminVendors, getAdminVendorById, updateVendor, softDeleteVendor,
  getFeaturedVendors, updateFeatured,
  listAdminBookings, getAdminBookingById, patchAdminBooking,
  listAdminUsers, changeUserRole,
  listAdminPackages, createPackage, getPackageById, patchPackage, softDeletePackage,
  getProfile, updateProfile,
  getAnalytics,
  fullSearchSync, removeFromSearch,
} from '@/backend/modules/admin/admin.service';

export const adminRoutes = new Hono();

async function requireAdmin(headers: Headers) {
  const session = await adminAuth.api.getSession({ headers });
  if (!session?.user) return null;
  if ((session.user as SessionUser).role !== 'admin') return null;
  return session.user as SessionUser;
}

// ── Vendors ───────────────────────────────────────────────────────────────────

adminRoutes.get('/vendors', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const { searchParams } = new URL(c.req.url);
    const { page, limit } = parsePagination(searchParams);
    const result = await listAdminVendors({
      status: c.req.query('status') ?? undefined,
      search: c.req.query('search') ?? undefined,
      page, limit,
    });
    return c.json(result);
  } catch (err) {
    console.error('[admin/vendors] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.get('/vendors/:id', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const vendor = await getAdminVendorById(c.req.param('id'));
    if (!vendor) return c.json({ error: 'Vendor not found' }, 404);
    return c.json(vendor);
  } catch (err) {
    console.error('[admin/vendors/:id] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.patch('/vendors/:id', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const body = await c.req.json();
    const result = await updateVendor(c.req.param('id'), user.id, body);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json(result.vendor);
  } catch (err) {
    console.error('[admin/vendors/:id] PATCH:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.delete('/vendors/:id', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const result = await softDeleteVendor(c.req.param('id'), user.id);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json(result);
  } catch (err) {
    console.error('[admin/vendors/:id] DELETE:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Featured ──────────────────────────────────────────────────────────────────

adminRoutes.get('/featured', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const result = await getFeaturedVendors();
    return c.json(result);
  } catch (err) {
    console.error('[admin/featured] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.patch('/featured', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const { updates } = await c.req.json();
    const result = await updateFeatured(updates);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 500);
    return c.json(result);
  } catch (err) {
    console.error('[admin/featured] PATCH:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Bookings ──────────────────────────────────────────────────────────────────

adminRoutes.get('/bookings', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const { searchParams } = new URL(c.req.url);
    const { page, limit } = parsePagination(searchParams);
    const result = await listAdminBookings({
      status: c.req.query('status') ?? undefined,
      search: c.req.query('search') ?? undefined,
      page, limit,
    });
    return c.json(result);
  } catch (err) {
    console.error('[admin/bookings] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.get('/bookings/:id', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const booking = await getAdminBookingById(c.req.param('id'));
    if (!booking) return c.json({ error: 'Booking not found' }, 404);
    return c.json(booking);
  } catch (err) {
    console.error('[admin/bookings/:id] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.patch('/bookings/:id', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const body = await c.req.json();
    const result = await patchAdminBooking(c.req.param('id'), user.id, body);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json(result.booking);
  } catch (err) {
    console.error('[admin/bookings/:id] PATCH:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Users ─────────────────────────────────────────────────────────────────────

adminRoutes.get('/users', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const { searchParams } = new URL(c.req.url);
    const { page, limit } = parsePagination(searchParams);
    const result = await listAdminUsers({
      role: c.req.query('role') ?? undefined,
      search: c.req.query('search') ?? undefined,
      page, limit,
    });
    return c.json(result);
  } catch (err) {
    console.error('[admin/users] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.patch('/users', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const { userId, role } = await c.req.json();
    const result = await changeUserRole(userId, role);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json(result.user);
  } catch (err) {
    console.error('[admin/users] PATCH:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Packages ──────────────────────────────────────────────────────────────────

adminRoutes.get('/packages', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const packages = await listAdminPackages();
    return c.json({ packages });
  } catch (err) {
    console.error('[admin/packages] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.post('/packages', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const body = await c.req.json();
    const result = await createPackage(body);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 500);
    return c.json(result.package, 201);
  } catch (err) {
    console.error('[admin/packages] POST:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.get('/packages/:id', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const pkg = await getPackageById(c.req.param('id'));
    if (!pkg) return c.json({ error: 'Package not found' }, 404);
    return c.json(pkg);
  } catch (err) {
    console.error('[admin/packages/:id] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.patch('/packages/:id', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const body = await c.req.json();
    const result = await patchPackage(c.req.param('id'), body);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json(result.package);
  } catch (err) {
    console.error('[admin/packages/:id] PATCH:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.delete('/packages/:id', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const result = await softDeletePackage(c.req.param('id'));
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json(result);
  } catch (err) {
    console.error('[admin/packages/:id] DELETE:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Analytics ─────────────────────────────────────────────────────────────────

adminRoutes.get('/analytics', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const data = await getAnalytics();
    return c.json(data);
  } catch (err) {
    console.error('[admin/analytics] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Profile ───────────────────────────────────────────────────────────────────

adminRoutes.get('/profile', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const result = await getProfile(user.id);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json(result.profile);
  } catch (err) {
    console.error('[admin/profile] GET:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.patch('/profile', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const { fullName } = await c.req.json();
    const result = await updateProfile(user.id, fullName);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json(result.profile);
  } catch (err) {
    console.error('[admin/profile] PATCH:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ── Search Sync ───────────────────────────────────────────────────────────────

adminRoutes.post('/search-sync', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const result = await fullSearchSync();
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 500);
    return c.json(result);
  } catch (err) {
    console.error('[admin/search-sync] POST:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

adminRoutes.delete('/search-sync', async (c) => {
  try {
    const user = await requireAdmin(c.req.raw.headers);
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    const { vendorId } = await c.req.json() as { vendorId: string };
    const result = await removeFromSearch(vendorId);
    return c.json(result);
  } catch (err) {
    console.error('[admin/search-sync] DELETE:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
