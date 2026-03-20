/**
 * Vendor Portal Controller — all /api/vendor/* routes.
 *
 * Routes handled:
 *   GET  /api/vendor/profile
 *   PATCH /api/vendor/profile
 *   GET  /api/vendor/services
 *   POST /api/vendor/services
 *   GET  /api/vendor/services/[id]
 *   PATCH /api/vendor/services/[id]
 *   DELETE /api/vendor/services/[id]
 *   GET  /api/vendor/bookings
 *   PATCH /api/vendor/bookings/[id]
 *   GET  /api/vendor/stats
 *   GET  /api/vendor/financials
 *   GET  /api/vendor/messages/[bookingId]
 *   POST /api/vendor/messages/[bookingId]
 *   POST /api/vendor/setup
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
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
} from './vendor-portal.service';

async function requireVendorSession(req: NextRequest) {
  const session = await vendorAuth.api.getSession({ headers: req.headers });
  if (!session?.user) return null;
  const role = (session.user as SessionUser).role;
  if (role !== 'vendor' && role !== 'admin') return null;
  return session.user as SessionUser;
}

export const VendorPortalController = {
  // ─── Profile ───────────────────────────────────────────────────────────────
  async getProfile(req: NextRequest) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const profile = await getVendorProfile(user.id);
      if (!profile) return ApiResponse.error('Vendor profile not found', 404);
      return ApiResponse.ok(profile);
    } catch (err) {
      console.error('[vendor/profile] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async updateProfile(req: NextRequest) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const body = await req.json();
      const result = await saveVendorProfile(user.id, body);
      if (result === null) return ApiResponse.error('Vendor profile not found', 404);
      return ApiResponse.ok({ success: true });
    } catch (err) {
      console.error('[vendor/profile] PATCH:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── Services ──────────────────────────────────────────────────────────────
  async listServices(req: NextRequest) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const services = await listVendorServices(user.id);
      if (services === null) return ApiResponse.error('Vendor profile not found', 404);
      return ApiResponse.ok(services);
    } catch (err) {
      console.error('[vendor/services] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async createService(req: NextRequest) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const body = await req.json();
      const result = await addService(user.id, body);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok({ id: result.id }, 201);
    } catch (err) {
      console.error('[vendor/services] POST:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async getService(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { id } = await ctx.params;
      const service = await getOneService(id, user.id);
      if (service === null) return ApiResponse.error('Service not found', 404);
      return ApiResponse.ok(service);
    } catch (err) {
      console.error('[vendor/services/:id] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async updateService(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { id } = await ctx.params;
      const body = await req.json();
      const result = await editService(id, user.id, body);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok({ success: true });
    } catch (err) {
      console.error('[vendor/services/:id] PATCH:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async deleteService(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { id } = await ctx.params;
      const result = await removeService(id, user.id);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok({ success: true });
    } catch (err) {
      console.error('[vendor/services/:id] DELETE:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── Bookings ──────────────────────────────────────────────────────────────
  async listBookings(req: NextRequest) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const bookings = await listVendorBookings(user.id);
      if (bookings === null) return ApiResponse.error('Vendor profile not found', 404);
      return ApiResponse.ok(bookings);
    } catch (err) {
      console.error('[vendor/bookings] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async updateBooking(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { id } = await ctx.params;
      const { status } = await req.json();
      const result = await updateBookingStatus(id, user.id, status);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok({ success: true });
    } catch (err) {
      console.error('[vendor/bookings/:id] PATCH:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── Stats & Financials ────────────────────────────────────────────────────
  async getStats(req: NextRequest) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const stats = await fetchVendorStats(user.id);
      if (stats === null) return ApiResponse.error('Vendor profile not found', 404);
      return ApiResponse.ok(stats);
    } catch (err) {
      console.error('[vendor/stats] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async getFinancials(req: NextRequest) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const financials = await fetchVendorFinancials(user.id);
      if (financials === null) return ApiResponse.error('Vendor profile not found', 404);
      return ApiResponse.ok(financials);
    } catch (err) {
      console.error('[vendor/financials] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── Conversations ─────────────────────────────────────────────────────────
  async listConversations(req: NextRequest) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const threads = await listVendorConversations(user.id);
      if (threads === null) return ApiResponse.error('Vendor profile not found', 404);
      return ApiResponse.ok(threads);
    } catch (err) {
      console.error('[vendor/conversations] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async getConversationMessages(req: NextRequest, ctx: { params: Promise<{ conversationId: string }> }) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { conversationId } = await ctx.params;
      const result = await getVendorConversation(conversationId, user.id);
      if ('error' in result) return ApiResponse.error((result as { error: string }).error, (result as { statusCode: number }).statusCode);
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[vendor/conversations/:id] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async sendConversationMessage(req: NextRequest, ctx: { params: Promise<{ conversationId: string }> }) {
    try {
      const user = await requireVendorSession(req);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      const { conversationId } = await ctx.params;
      const { content } = await req.json();
      const result = await sendVendorMessage(conversationId, user.id, content);
      if ('error' in result) return ApiResponse.error((result as { error: string }).error, (result as { statusCode: number }).statusCode);
      return ApiResponse.ok((result as { message: unknown }).message, 201);
    } catch (err) {
      console.error('[vendor/conversations/:id] POST:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── Setup ─────────────────────────────────────────────────────────────────
  async setup(req: NextRequest) {
    try {
      const session = await vendorAuth.api.getSession({ headers: req.headers });
      if (!session?.user) return ApiResponse.error('Unauthorized', 401);
      const body = await req.json();
      const result = await setupVendorProfile(session.user.id as string, session.user.email, body);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[vendor/setup] POST:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },
};
