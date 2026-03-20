/**
 * Admin Controller — all /api/admin/* routes.
 *
 * Routes handled:
 *   GET  /api/admin/vendors
 *   GET  /api/admin/vendors/[id]
 *   PATCH /api/admin/vendors/[id]
 *   DELETE /api/admin/vendors/[id]
 *   GET  /api/admin/featured
 *   PATCH /api/admin/featured
 *   GET  /api/admin/bookings
 *   GET  /api/admin/bookings/[id]
 *   PATCH /api/admin/bookings/[id]
 *   GET  /api/admin/users
 *   PATCH /api/admin/users
 *   GET  /api/admin/packages
 *   POST /api/admin/packages
 *   GET  /api/admin/packages/[id]
 *   PATCH /api/admin/packages/[id]
 *   DELETE /api/admin/packages/[id]
 *   GET  /api/admin/analytics
 *   GET  /api/admin/profile
 *   PATCH /api/admin/profile
 *   POST /api/admin/search-sync
 *   DELETE /api/admin/search-sync
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
import { parsePagination } from '@/backend/utils/pagination';
import { adminAuth } from '@/backend/config/admin-auth.config';
import { env } from '@/backend/config/env';
import type { SessionUser } from '@/backend/types/auth.types';
import {
  PREVIEW_VENDORS, PREVIEW_BOOKINGS, PREVIEW_USERS,
  PREVIEW_FEATURED, PREVIEW_ANALYTICS, PREVIEW_PACKAGES,
} from '@/lib/admin-preview-data';
import {
  listAdminVendors, getAdminVendorById, updateVendor, softDeleteVendor,
  getFeaturedVendors, updateFeatured,
  listAdminBookings, getAdminBookingById, patchAdminBooking,
  listAdminUsers, changeUserRole,
  listAdminPackages, createPackage, getPackageById, patchPackage, softDeletePackage,
  getProfile, updateProfile,
  getAnalytics,
  fullSearchSync, removeFromSearch,
} from './admin.service';

async function requireAdminSession(req: NextRequest) {
  const session = await adminAuth.api.getSession({ headers: req.headers });
  if (!session?.user) return null;
  if ((session.user as SessionUser).role !== 'admin') return null;
  return session.user as SessionUser;
}

const isPreview = () => env.adminDevPreview;

export const AdminController = {
  // ─── Vendors ─────────────────────────────────────────────────────────────
  async listVendors(req: NextRequest) {
    if (isPreview()) return ApiResponse.ok(PREVIEW_VENDORS);
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { searchParams } = new URL(req.url);
      const { page, limit } = parsePagination(searchParams);
      const result = await listAdminVendors({ status: searchParams.get('status') ?? undefined, search: searchParams.get('search') ?? undefined, page, limit });
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[admin/vendors] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async getVendor(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { id } = await ctx.params;
      const vendor = await getAdminVendorById(id);
      if (!vendor) return ApiResponse.error('Vendor not found', 404);
      return ApiResponse.ok(vendor);
    } catch (err) {
      console.error('[admin/vendors/:id] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async updateVendor(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { id } = await ctx.params;
      const body = await req.json();
      const result = await updateVendor(id, user.id, body);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result.vendor);
    } catch (err) {
      console.error('[admin/vendors/:id] PATCH:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async deleteVendor(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { id } = await ctx.params;
      const result = await softDeleteVendor(id, user.id);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[admin/vendors/:id] DELETE:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── Featured ────────────────────────────────────────────────────────────
  async getFeatured(req: NextRequest) {
    if (isPreview()) return ApiResponse.ok(PREVIEW_FEATURED);
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const result = await getFeaturedVendors();
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[admin/featured] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async updateFeatured(req: NextRequest) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { updates } = await req.json();
      const result = await updateFeatured(updates);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[admin/featured] PATCH:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── Bookings ─────────────────────────────────────────────────────────────
  async listBookings(req: NextRequest) {
    if (isPreview()) return ApiResponse.ok(PREVIEW_BOOKINGS);
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { searchParams } = new URL(req.url);
      const { page, limit } = parsePagination(searchParams);
      const result = await listAdminBookings({ status: searchParams.get('status') ?? undefined, search: searchParams.get('search') ?? undefined, page, limit });
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[admin/bookings] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async getBooking(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { id } = await ctx.params;
      const booking = await getAdminBookingById(id);
      if (!booking) return ApiResponse.error('Booking not found', 404);
      return ApiResponse.ok(booking);
    } catch (err) {
      console.error('[admin/bookings/:id] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async updateBooking(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { id } = await ctx.params;
      const body = await req.json();
      const result = await patchAdminBooking(id, user.id, body);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result.booking);
    } catch (err) {
      console.error('[admin/bookings/:id] PATCH:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── Users ───────────────────────────────────────────────────────────────
  async listUsers(req: NextRequest) {
    if (isPreview()) return ApiResponse.ok(PREVIEW_USERS);
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { searchParams } = new URL(req.url);
      const { page, limit } = parsePagination(searchParams);
      const result = await listAdminUsers({ role: searchParams.get('role') ?? undefined, search: searchParams.get('search') ?? undefined, page, limit });
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[admin/users] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async updateUser(req: NextRequest) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { userId, role } = await req.json();
      const result = await changeUserRole(userId, role);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result.user);
    } catch (err) {
      console.error('[admin/users] PATCH:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── Packages ─────────────────────────────────────────────────────────────
  async listPackages(req: NextRequest) {
    if (isPreview()) return ApiResponse.ok(PREVIEW_PACKAGES);
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const packages = await listAdminPackages();
      return ApiResponse.ok({ packages });
    } catch (err) {
      console.error('[admin/packages] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async createPackage(req: NextRequest) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const body = await req.json();
      const result = await createPackage(body);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result.package, 201);
    } catch (err) {
      console.error('[admin/packages] POST:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async getPackage(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { id } = await ctx.params;
      const pkg = await getPackageById(id);
      if (!pkg) return ApiResponse.error('Package not found', 404);
      return ApiResponse.ok(pkg);
    } catch (err) {
      console.error('[admin/packages/:id] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async updatePackage(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { id } = await ctx.params;
      const body = await req.json();
      const result = await patchPackage(id, body);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result.package);
    } catch (err) {
      console.error('[admin/packages/:id] PATCH:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async deletePackage(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { id } = await ctx.params;
      const result = await softDeletePackage(id);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[admin/packages/:id] DELETE:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── Analytics ────────────────────────────────────────────────────────────
  async getAnalytics(req: NextRequest) {
    if (isPreview()) return ApiResponse.ok(PREVIEW_ANALYTICS);
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const data = await getAnalytics();
      return ApiResponse.ok(data);
    } catch (err) {
      console.error('[admin/analytics] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── Profile ──────────────────────────────────────────────────────────────
  async getProfile(req: NextRequest) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const result = await getProfile(user.id);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result.profile);
    } catch (err) {
      console.error('[admin/profile] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async updateProfile(req: NextRequest) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { fullName } = await req.json();
      const result = await updateProfile(user.id, fullName);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result.profile);
    } catch (err) {
      console.error('[admin/profile] PATCH:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── Search Sync ──────────────────────────────────────────────────────────
  async searchSync(req: NextRequest) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const result = await fullSearchSync();
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[admin/search-sync] POST:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async removeFromSearch(req: NextRequest) {
    try {
      const user = await requireAdminSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { vendorId } = await req.json() as { vendorId: string };
      const result = await removeFromSearch(vendorId);
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[admin/search-sync] DELETE:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },
};
