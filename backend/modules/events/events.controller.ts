import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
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
  bookEventTicket, // newly added
} from './events.service';

async function requireRole(req: NextRequest, allowedRoles: ('admin' | 'vendor')[]) {
  const session = await vendorAuth.api.getSession({ headers: req.headers });
  if (!session?.user) return null;
  const role = (session.user as SessionUser).role;
  if (!allowedRoles.includes(role as any)) return null;
  return session.user as SessionUser;
}

export const EventsController = {
  // ─── VENDOR PORTAL ───────────────────────────────────────────────────────
  async createEvent(req: NextRequest) {
    try {
      const user = await requireRole(req, ['vendor', 'admin']);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      
      const body = await req.json();
      const result = await createVendorEvent(user.id, body);
      
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result, 201);
    } catch (err) {
      console.error('[vendor/events] POST:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async listVendorEvents(req: NextRequest) {
    try {
      const user = await requireRole(req, ['vendor']);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      
      const events = await getVendorEvents(user.id);
      return ApiResponse.ok(events || []);
    } catch (err) {
      console.error('[vendor/events] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async updateVendorEvent(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireRole(req, ['vendor']);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      
      const { id } = await ctx.params;
      const body = await req.json();
      
      const result = await updateVendorEvent(id, user.id, body);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok({ success: true });
    } catch (err) {
      console.error('[vendor/events/:id] PATCH:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── ADMIN PORTAL ────────────────────────────────────────────────────────
  async listAdminEvents(req: NextRequest) {
    try {
      const user = await requireRole(req, ['admin']);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      
      const events = await getAdminEvents();
      return ApiResponse.ok(events || []);
    } catch (err) {
      console.error('[admin/events] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async updateEventStatus(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const user = await requireRole(req, ['admin']);
      if (!user) return ApiResponse.error('Unauthorized', 401);
      
      const { id } = await ctx.params;
      const { status, placement } = await req.json();
      
      const result = await updateAdminEventStatus(id, status, placement);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok({ success: true });
    } catch (err) {
      console.error('[admin/events/:id] PATCH:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  // ─── PUBLIC APP (LIVE EVENTS FEED) ───────────────────────────────────────
  async listPublicEvents(req: NextRequest) {
    try {
      const { searchParams } = new URL(req.url);
      const city = searchParams.get('city') || undefined;
      const placement = searchParams.get('placement') as 'hero' | 'spotlight' | undefined;
      
      const events = await getPublicEvents({ city, placement });
      return ApiResponse.ok(events);
    } catch (err) {
      console.error('[public/events] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async getEvent(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
      const { id } = await ctx.params;
      const event = await getPublicEventById(id);
      
      if (!event) return ApiResponse.error('Event not found', 404);
      return ApiResponse.ok(event);
    } catch (err) {
      console.error('[public/events/:id] GET:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async bookTicket(req: NextRequest) {
    try {
      // User must be authenticated to book a ticket
      // Usually would be consumer auth, but for demo relying on general auth or just simulating
      let userId = "00000000-0000-0000-0000-000000000000"; // Mock consumer user ID for MVP
      const session = await vendorAuth.api.getSession({ headers: req.headers });
      if (session?.user) {
        userId = session.user.id;
      }

      const body = await req.json();
      const { eventId, ticketTierId, quantity } = body;

      if (!eventId || !ticketTierId || !quantity) {
        return ApiResponse.error('Missing required fields', 400);
      }

      const result = await bookEventTicket(userId, eventId, ticketTierId, quantity);
      if ('error' in result) {
        return ApiResponse.error(result.error as string, result.statusCode);
      }

      return ApiResponse.ok(result, 201);
    } catch (err) {
      console.error('[public/events/book] POST:', err);
      return ApiResponse.error('Internal server error', 500);
    }
  }
};
