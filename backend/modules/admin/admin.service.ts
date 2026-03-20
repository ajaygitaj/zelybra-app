/**
 * Admin Service — admin portal business logic.
 */
import {
  findAdminVendors,
  findAdminVendorById,
  updateAdminVendor,
  fetchVendorForSync,
  fetchAllApprovedVendorsForSync,
  findFeaturedVendors,
  bulkUpdateFeatured,
  findAdminBookings,
  findAdminBookingById,
  updateAdminBooking,
  findAdminUsers,
  updateUserRole,
  findAllAdminPackages,
  findAdminPackageById,
  createAdminPackage,
  updateAdminPackage,
  getAdminProfile,
  updateAdminProfile,
  getAnalytics,
} from './admin.repository';
import { getMeiliClient, VENDORS_INDEX, configureVendorsIndex } from '@/backend/config/search.config';
import type { VendorDocument } from '@/backend/config/search.config';


// ─── Meilisearch Helpers ──────────────────────────────────────────────────────

async function syncVendorToSearch(vendorId: string, verificationStatus: string) {
  const client = getMeiliClient();
  if (!client) return;
  const index = client.index<VendorDocument>(VENDORS_INDEX);

  if (verificationStatus === 'approved') {
    const rows = await fetchVendorForSync(vendorId);
    const v = rows[0];
    if (v) {
      const avg = v.reviews.length
        ? v.reviews.reduce((s: number, r: { rating: number }) => s + r.rating, 0) / v.reviews.length
        : null;
      await index.addDocuments([{
        ...v,
        avgRating: avg ? Math.round(avg * 10) / 10 : null,
        reviewCount: v.reviews.length,
      }], { primaryKey: 'id' }).catch(console.error);
    }
  } else {
    await index.deleteDocument(vendorId).catch(() => {});
  }
}

// ─── Vendors ─────────────────────────────────────────────────────────────────

export async function listAdminVendors(opts: { status?: string; search?: string; page: number; limit: number }) {
  const { total, vendors } = await findAdminVendors(opts);
  const formattedVendors = vendors.map((v) => ({
    id: v.id,
    businessName: v.businessName,
    slug: v.slug,
    category: v.category,
    cities: v.cities,
    trustTier: v.trustTier,
    verificationStatus: v.verificationStatus,
    isFeatured: v.isFeatured,
    featuredRank: v.featuredRank,
    minPrice: v.minPrice,
    maxPrice: v.maxPrice,
    coverImage: v.coverImage,
    createdAt: v.createdAt,
    user: { fullName: v.userFullName, email: v.userEmail, phone: v.userPhone },
  }));
  return { vendors: formattedVendors, pagination: { page: opts.page, limit: opts.limit, total, totalPages: Math.ceil(total / opts.limit) } };
}

export async function getAdminVendorById(id: string) {
  const vendor = await findAdminVendorById(id);
  if (!vendor) return null;
  return {
    ...vendor,
    user: { id: vendor.userId, fullName: vendor.userFullName, email: vendor.userEmail, phone: vendor.userPhone, role: vendor.userRole },
  };
}

export async function updateVendor(id: string, adminUserId: string, body: {
  verificationStatus?: string;
  trustTier?: string;
  isFeatured?: boolean;
  featuredRank?: number;
  rejectionReason?: string;
}) {
  const current = await findAdminVendorById(id);
  if (!current) return { error: 'Vendor not found', statusCode: 404 };

  const updates: Record<string, unknown> = {};
  if (body.verificationStatus !== undefined) {
    updates.verificationStatus = body.verificationStatus;
    if (body.verificationStatus === 'approved' && current.trustTier === 'new') {
      updates.trustTier = 'verified';
    }
  }
  if (body.trustTier !== undefined) updates.trustTier = body.trustTier;
  if (body.isFeatured !== undefined) updates.isFeatured = body.isFeatured;
  if (body.featuredRank !== undefined) updates.featuredRank = body.featuredRank;
  if (body.rejectionReason !== undefined) {
    const currentMeta = (current.metadata as Record<string, unknown>) ?? {};
    updates.metadata = { ...currentMeta, rejectionReason: body.rejectionReason, rejectedAt: new Date().toISOString(), rejectedBy: adminUserId };
  }

  const updated = await updateAdminVendor(id, updates as Parameters<typeof updateAdminVendor>[1]);
  if (!updated) return { error: 'Vendor not found', statusCode: 404 };

  if (body.verificationStatus !== undefined) {
    syncVendorToSearch(id, updated.verificationStatus).catch(console.error);
  }

  return { vendor: updated };
}

export async function softDeleteVendor(id: string, adminUserId: string) {
  const current = await findAdminVendorById(id);
  if (!current) return { error: 'Vendor not found', statusCode: 404 };

  const currentMeta = (current.metadata as Record<string, unknown>) ?? {};
  const updated = await updateAdminVendor(id, {
    verificationStatus: 'rejected',
    metadata: { ...currentMeta, softRejectedAt: new Date().toISOString(), softRejectedBy: adminUserId },
  });
  return { success: true, vendor: updated };
}

// ─── Featured ─────────────────────────────────────────────────────────────────

export async function getFeaturedVendors() {
  const vendors = await findFeaturedVendors();
  return { vendors: vendors.map((v) => ({ ...v, user: { fullName: v.userFullName, email: v.userEmail } })) };
}

export async function updateFeatured(updates: Array<{ id: string; featuredRank: number; isFeatured: boolean }>) {
  if (!Array.isArray(updates) || updates.length === 0) {
    return { error: 'updates array is required', statusCode: 400 };
  }
  const results = await bulkUpdateFeatured(updates);
  return { success: true, updated: results };
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

export async function listAdminBookings(opts: { status?: string; search?: string; page: number; limit: number }) {
  const { total, bookings } = await findAdminBookings(opts);
  const formatted = bookings.map((b) => ({
    id: b.id, eventType: b.eventType, eventDate: b.eventDate, city: b.city,
    guestCount: b.guestCount, status: b.status, totalAmount: b.totalAmount,
    tokenAmount: b.tokenAmount, specialRequests: b.specialRequests,
    createdAt: b.createdAt, updatedAt: b.updatedAt, packageId: b.packageId,
    user: { id: b.userId, fullName: b.userFullName, email: b.userEmail, phone: b.userPhone },
  }));
  return { bookings: formatted, pagination: { page: opts.page, limit: opts.limit, total, totalPages: Math.ceil(total / opts.limit) } };
}

export async function getAdminBookingById(id: string) {
  const data = await findAdminBookingById(id);
  if (!data) return null;
  const { booking, vendorBreakdown, payments } = data;
  return {
    id: booking.id, eventType: booking.eventType, eventDate: booking.eventDate, city: booking.city,
    guestCount: booking.guestCount, status: booking.status, totalAmount: booking.totalAmount,
    tokenAmount: booking.tokenAmount, tokenPercentage: booking.tokenPercentage,
    specialRequests: booking.specialRequests, metadata: booking.metadata,
    createdAt: booking.createdAt, updatedAt: booking.updatedAt, packageId: booking.packageId,
    user: { id: booking.userId, fullName: booking.userFullName, email: booking.userEmail, phone: booking.userPhone },
    vendors: vendorBreakdown.map((v) => ({
      id: v.id, serviceCategory: v.serviceCategory, price: v.price, status: v.status, vendorNotes: v.vendorNotes,
      vendor: { id: v.vendorId, businessName: v.vendorBusinessName, slug: v.vendorSlug, trustTier: v.vendorTrustTier, coverImage: v.vendorCoverImage },
    })),
    payments,
  };
}

export async function patchAdminBooking(id: string, adminUserId: string, body: { status?: string; adminNotes?: string }) {
  const updated = await updateAdminBooking(id, adminUserId, body);
  if (!updated) return { error: 'Booking not found', statusCode: 404 };
  return { booking: updated };
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function listAdminUsers(opts: { role?: string; search?: string; page: number; limit: number }) {
  const { total, users } = await findAdminUsers(opts);
  return { users, pagination: { page: opts.page, limit: opts.limit, total, totalPages: Math.ceil(total / opts.limit) } };
}

export async function changeUserRole(userId: string, role: string) {
  const VALID_ROLES = ['user', 'vendor', 'admin'];
  if (!userId || !role || !VALID_ROLES.includes(role)) {
    return { error: !userId || !role ? 'userId and role are required' : 'Invalid role', statusCode: 400 };
  }
  const updated = await updateUserRole(userId, role);
  if (!updated) return { error: 'User not found', statusCode: 404 };
  return { user: updated };
}

// ─── Packages ─────────────────────────────────────────────────────────────────

function generatePackageSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

export async function listAdminPackages() {
  return findAllAdminPackages();
}

export async function createPackage(body: {
  name: string; celebrationType: string; tier: string; basePrice: string | number;
  guestRangeMin?: string | number; guestRangeMax?: string | number;
  description?: string; shortDescription?: string; coverImage?: string;
  services?: unknown[]; isActive?: boolean; sortOrder?: string | number;
}) {
  if (!body.name || !body.celebrationType || !body.tier || !body.basePrice) {
    return { error: 'Missing required fields: name, celebrationType, tier, basePrice', statusCode: 400 };
  }
  const slug = `${generatePackageSlug(body.name)}-${Date.now()}`;
  const pkg = await createAdminPackage({
    name: body.name, slug, celebrationType: body.celebrationType, tier: body.tier,
    basePrice: parseInt(String(body.basePrice)),
    guestRangeMin: body.guestRangeMin ? parseInt(String(body.guestRangeMin)) : 0,
    guestRangeMax: body.guestRangeMax ? parseInt(String(body.guestRangeMax)) : 9999,
    description: body.description ?? null, shortDescription: body.shortDescription ?? null,
    coverImage: body.coverImage ?? null, services: (body.services ?? []) as unknown[],
    isActive: body.isActive !== undefined ? body.isActive : true,
    sortOrder: body.sortOrder ? parseInt(String(body.sortOrder)) : 0,
  });
  return { package: pkg };
}

export async function getPackageById(id: string) {
  return findAdminPackageById(id);
}

export async function patchPackage(id: string, body: Record<string, unknown>) {
  const existing = await findAdminPackageById(id);
  if (!existing) return { error: 'Package not found', statusCode: 404 };

  const updates: Partial<typeof import('@/db/schema').packages.$inferInsert> = {};
  if (body.name !== undefined) updates.name = body.name as string;
  if (body.celebrationType !== undefined) updates.celebrationType = body.celebrationType as typeof updates.celebrationType;
  if (body.tier !== undefined) updates.tier = body.tier as typeof updates.tier;
  if (body.basePrice !== undefined) updates.basePrice = parseInt(String(body.basePrice));
  if (body.guestRangeMin !== undefined) updates.guestRangeMin = parseInt(String(body.guestRangeMin));
  if (body.guestRangeMax !== undefined) updates.guestRangeMax = parseInt(String(body.guestRangeMax));
  if (body.description !== undefined) updates.description = body.description as string;
  if (body.shortDescription !== undefined) updates.shortDescription = body.shortDescription as string;
  if (body.coverImage !== undefined) updates.coverImage = body.coverImage as string;
  if (body.services !== undefined) updates.services = body.services as unknown[];
  if (body.isActive !== undefined) updates.isActive = body.isActive as boolean;
  if (body.sortOrder !== undefined) updates.sortOrder = parseInt(String(body.sortOrder));

  const updated = await updateAdminPackage(id, updates);
  return { package: updated };
}

export async function softDeletePackage(id: string) {
  const existing = await findAdminPackageById(id);
  if (!existing) return { error: 'Package not found', statusCode: 404 };
  const updated = await updateAdminPackage(id, { isActive: false });
  return { success: true, package: updated };
}

// ─── Admin Profile ────────────────────────────────────────────────────────────

export async function getProfile(adminId: string) {
  const user = await getAdminProfile(adminId);
  if (!user) return { error: 'User not found', statusCode: 404 };
  return { profile: user };
}

export async function updateProfile(adminId: string, fullName: string) {
  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
    return { error: 'fullName must be at least 2 characters', statusCode: 400 };
  }
  const updated = await updateAdminProfile(adminId, fullName);
  if (!updated) return { error: 'User not found', statusCode: 404 };
  return { profile: updated };
}

// ─── Analytics ────────────────────────────────────────────────────────────────

export { getAnalytics };

// ─── Search Sync ──────────────────────────────────────────────────────────────

export async function fullSearchSync() {
  const client = getMeiliClient();
  if (!client) return { error: 'Meilisearch not configured. Set MEILISEARCH_HOST and MEILISEARCH_API_KEY env vars.', statusCode: 503 };

  await configureVendorsIndex(client);
  const data = await fetchAllApprovedVendorsForSync();

  const documents: VendorDocument[] = data.map(({ reviews: vReviews, ...rest }) => {
    const avg = vReviews.length ? vReviews.reduce((s, r) => s + r.rating, 0) / vReviews.length : null;
    return { ...rest, avgRating: avg ? Math.round(avg * 10) / 10 : null, reviewCount: vReviews.length };
  });

  const index = client.index<VendorDocument>(VENDORS_INDEX);
  const task = await index.addDocuments(documents, { primaryKey: 'id' });
  return { success: true, indexed: documents.length, taskUid: task.taskUid };
}

export async function removeFromSearch(vendorId: string) {
  const client = getMeiliClient();
  if (!client) return { success: true }; // no-op if not configured

  const index = client.index(VENDORS_INDEX);
  await index.deleteDocument(vendorId);
  return { success: true };
}
