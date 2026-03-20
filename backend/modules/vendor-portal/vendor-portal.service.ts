/**
 * Vendor Portal Service — business logic for vendor dashboard.
 */
import {
  getVendorProfileByUserId,
  updateVendorProfile,
  getVendorServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  syncVendorPricing,
  getVendorBookingList,
  getVendorStats,
  getVendorFinancials,
  getOrCreateConversation,
  getUserConversationList,
  getVendorConversationList,
  getConversationMessages,
  checkUserConversationAccess,
  checkVendorConversationAccess,
  insertConversationMessage,
  markConversationRead,
  vendorProfileExists,
  createVendorProfile,
  isSlugTaken,
} from './vendor-portal.repository';
import { timeAgo } from '@/backend/utils/date';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq } from 'drizzle-orm';

// ─── Profile ─────────────────────────────────────────────────────────────────

export async function getVendorProfile(userId: string) {
  const p = await getVendorProfileByUserId(userId);
  if (!p) return null;

  const meta = (p.metadata as Record<string, unknown>) ?? {};
  const cities = (p.cities as string[]) ?? [];
  const categories = (p.category as string[]) ?? [];
  const socialLinks = (p.socialLinks as Record<string, string>) ?? {};

  return {
    id: p.id,
    businessName: p.businessName,
    description: p.description ?? '',
    city: cities[0] ?? '',
    cities,
    address: (meta.address as string) ?? '',
    mobile: p.contactPhone ?? '',
    whatsappNumber: p.whatsappNumber ?? '',
    email: p.contactEmail ?? '',
    establishedYear: (meta.establishedYear as number) ?? new Date().getFullYear(),
    basicPrice: p.minPrice,
    maxPrice: p.maxPrice ?? undefined,
    capacity: (meta.capacity as number) ?? undefined,
    category: categories[0] ?? '',
    categories,
    coverImage: p.coverImage ?? '',
    galleryImages: (p.galleryImages as string[]) ?? [],
    socialLinks,
  };
}

export async function saveVendorProfile(userId: string, data: {
  businessName: string;
  description?: string;
  city?: string;
  address?: string;
  mobile?: string;
  whatsappNumber?: string;
  email?: string;
  establishedYear?: number;
  basicPrice?: number;
  maxPrice?: number | null;
  capacity?: number;
  category?: string;
  coverImage?: string;
  galleryImages?: string[];
  socialLinks?: Record<string, string>;
}) {
  return updateVendorProfile(userId, data);
}

// ─── Services ─────────────────────────────────────────────────────────────────

export async function listVendorServices(userId: string) {
  const profile = await getVendorProfileByUserId(userId);
  if (!profile) return null;

  const services = await getVendorServices(profile.id);
  return services.map((s) => ({
    id: s.id,
    name: s.serviceName,
    description: s.description ?? '',
    basePrice: s.basePrice,
    pricePerGuest: s.pricePerGuest ?? undefined,
    inclusions: (s.inclusions as string[]) ?? [],
    exclusions: (s.exclusions as string[]) ?? [],
    isActive: s.isActive,
    status: s.isActive ? 'active' : 'draft',
    category: s.category ?? '',
    city: s.city ?? '',
    image: s.imageUrl ?? '',
  }));
}

export async function getOneService(serviceId: string, userId: string) {
  const profile = await getVendorProfileByUserId(userId);
  if (!profile) return null;

  const s = await getServiceById(serviceId, profile.id);
  if (!s) return null;

  return {
    id: s.id,
    name: s.serviceName,
    description: s.description ?? '',
    basePrice: s.basePrice,
    pricePerGuest: s.pricePerGuest ?? undefined,
    inclusions: (s.inclusions as string[]) ?? [],
    exclusions: (s.exclusions as string[]) ?? [],
    isActive: s.isActive,
    imageUrl: s.imageUrl ?? '',
    category: s.category ?? '',
    city: s.city ?? '',
  };
}

export async function addService(userId: string, data: {
  name: string; description?: string; category?: string; city?: string;
  basePrice: number; pricePerGuest?: number | null; imageUrl?: string | null;
  inclusions?: string[]; exclusions?: string[]; isActive?: boolean;
}) {
  const profile = await getVendorProfileByUserId(userId);
  if (!profile) return { error: 'Vendor profile not found', statusCode: 404 };

  if (data.isActive !== false) {
    if (!data.name || !data.description || !data.category || !data.city) {
      return { error: 'Name, description, category, and city are required to publish a listing.', statusCode: 422 };
    }
    if (!data.imageUrl) {
      return { error: 'A cover image is required to publish a listing. Add an image or save as draft.', statusCode: 422 };
    }
  }

  const created = await createService(profile.id, data);
  await syncVendorPricing(profile.id);
  return { id: created.id };
}

export async function editService(serviceId: string, userId: string, data: {
  name?: string; description?: string; category?: string; city?: string;
  basePrice?: number; pricePerGuest?: number | null; imageUrl?: string | null;
  inclusions?: string[]; exclusions?: string[]; isActive?: boolean;
}) {
  const profile = await getVendorProfileByUserId(userId);
  if (!profile) return { error: 'Vendor profile not found', statusCode: 404 };

  const updated = await updateService(serviceId, profile.id, data);
  if (!updated) return { error: 'Service not found', statusCode: 404 };

  await syncVendorPricing(profile.id);
  return { success: true };
}

export async function removeService(serviceId: string, userId: string) {
  const profile = await getVendorProfileByUserId(userId);
  if (!profile) return { error: 'Vendor profile not found', statusCode: 404 };

  const deleted = await deleteService(serviceId, profile.id);
  if (!deleted) return { error: 'Service not found', statusCode: 404 };

  await syncVendorPricing(profile.id);
  return { success: true };
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

export async function listVendorBookings(userId: string) {
  const profile = await getVendorProfileByUserId(userId);
  if (!profile) return null;

  const results = await getVendorBookingList(profile.id);
  return results.map((r) => ({
    id: r.id,
    bookingId: r.bookingId,
    clientName: r.clientName,
    eventType: r.eventType,
    date: new Date(r.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    guests: r.guestCount,
    location: r.city,
    status: r.vendorStatus,
    totalAmount: r.totalAmount,
    tokenAmount: r.tokenAmount,
    message: r.specialRequests ?? '',
    requestedAt: timeAgo(new Date(r.bookingCreatedAt)),
  }));
}

export async function updateBookingStatus(bookingVendorId: string, userId: string, status: string) {
  const VALID_STATUSES = ['accepted', 'rejected', 'confirmed'];
  if (!VALID_STATUSES.includes(status)) {
    return { error: 'Invalid status', statusCode: 400 };
  }

  const profile = await getVendorProfileByUserId(userId);
  if (!profile) return { error: 'Vendor profile not found', statusCode: 404 };

  const rows = await db.update(schema.bookingVendors)
    .set({ status: status as 'accepted' | 'rejected' | 'confirmed' })
    .where(
      eq(schema.bookingVendors.id, bookingVendorId),
    )
    .returning({ id: schema.bookingVendors.id, vendorId: schema.bookingVendors.vendorId });

  const row = rows.find((r) => r.vendorId === profile.id);
  if (!row) return { error: 'Booking not found', statusCode: 404 };

  return { success: true };
}

// ─── Stats & Financials ───────────────────────────────────────────────────────

export async function fetchVendorStats(userId: string) {
  const profile = await getVendorProfileByUserId(userId);
  if (!profile) return null;
  return getVendorStats(profile.id);
}

export async function fetchVendorFinancials(userId: string) {
  const profile = await getVendorProfileByUserId(userId);
  if (!profile) return null;
  return getVendorFinancials(profile.id);
}

// ─── Conversations (User-side) ─────────────────────────────────────────────────

export async function startOrGetConversation(customerUserId: string, vendorProfileId: string) {
  const conversationId = await getOrCreateConversation(customerUserId, vendorProfileId);
  return { conversationId };
}

export async function listUserConversations(customerUserId: string) {
  return getUserConversationList(customerUserId);
}

export async function getUserConversation(conversationId: string, userId: string) {
  const hasAccess = await checkUserConversationAccess(conversationId, userId);
  if (!hasAccess) return { error: 'Forbidden', statusCode: 403 };

  await markConversationRead(conversationId, userId);
  const rows = await getConversationMessages(conversationId);
  return rows.map((m) => ({ ...m, isFromUser: m.senderId === userId }));
}

export async function sendUserMessage(conversationId: string, userId: string, content: string) {
  if (!content || typeof content !== 'string' || !content.trim()) {
    return { error: 'content is required', statusCode: 400 };
  }
  const hasAccess = await checkUserConversationAccess(conversationId, userId);
  if (!hasAccess) return { error: 'Forbidden', statusCode: 403 };

  const msg = await insertConversationMessage(conversationId, userId, content);
  return { message: msg };
}

// ─── Conversations (Vendor-side) ───────────────────────────────────────────────

export async function listVendorConversations(userId: string) {
  const profile = await getVendorProfileByUserId(userId);
  if (!profile) return null;
  return getVendorConversationList(profile.id, userId);
}

export async function getVendorConversation(conversationId: string, userId: string) {
  const profile = await getVendorProfileByUserId(userId);
  if (!profile) return { error: 'Vendor profile not found', statusCode: 404 };

  const hasAccess = await checkVendorConversationAccess(conversationId, profile.id);
  if (!hasAccess) return { error: 'Forbidden', statusCode: 403 };

  await markConversationRead(conversationId, userId);
  const rows = await getConversationMessages(conversationId);
  return rows.map((m) => ({ ...m, isFromVendor: m.senderId === userId }));
}

export async function sendVendorMessage(conversationId: string, userId: string, content: string) {
  if (!content || typeof content !== 'string' || !content.trim()) {
    return { error: 'content is required', statusCode: 400 };
  }
  const profile = await getVendorProfileByUserId(userId);
  if (!profile) return { error: 'Vendor profile not found', statusCode: 404 };

  const hasAccess = await checkVendorConversationAccess(conversationId, profile.id);
  if (!hasAccess) return { error: 'Forbidden', statusCode: 403 };

  const msg = await insertConversationMessage(conversationId, userId, content);
  return { message: msg };
}

// ─── Setup ─────────────────────────────────────────────────────────────────────

function toSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');
}

async function generateUniqueSlug(base: string): Promise<string> {
  const slug = toSlug(base);
  for (let attempt = 0; ; attempt++) {
    const candidate = attempt === 0 ? slug : `${slug}-${attempt}`;
    const taken = await isSlugTaken(candidate);
    if (!taken) return candidate;
  }
}

export async function setupVendorProfile(userId: string, userEmail: string | null | undefined, data: {
  businessName: string;
  category?: string;
  city?: string;
}) {
  if (!data.businessName?.trim()) {
    return { error: 'Business name is required', statusCode: 400 };
  }

  const alreadyExists = await vendorProfileExists(userId);
  if (alreadyExists) return { success: true, alreadyExists: true };

  const slug = await generateUniqueSlug(data.businessName);
  await createVendorProfile(userId, data.businessName, slug, data.category, data.city, userEmail);

  return { success: true };
}
