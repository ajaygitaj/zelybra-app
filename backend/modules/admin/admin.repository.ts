/**
 * Admin Repository — full-table access queries for admin operations.
 */
import { db } from '@/db';
import * as schema from '@/db/schema';
import { and, asc, count, desc, eq, gte, sql, sum } from 'drizzle-orm';

// ─── Vendors ─────────────────────────────────────────────────────────────────

export async function findAdminVendors(opts: {
  status?: string;
  search?: string;
  page: number;
  limit: number;
}) {
  const { status, search, page, limit } = opts;
  const offset = (page - 1) * limit;
  const conditions = [];

  if (status) conditions.push(eq(schema.vendorProfiles.verificationStatus, status as 'pending' | 'approved' | 'rejected' | 'under_review'));
  if (search) {
    conditions.push(
      sql`(${schema.vendorProfiles.businessName} ILIKE ${`%${search}%`} OR ${schema.users.fullName} ILIKE ${`%${search}%`} OR ${schema.users.email} ILIKE ${`%${search}%`})`
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [totalResult] = await db
    .select({ count: count() })
    .from(schema.vendorProfiles)
    .leftJoin(schema.users, eq(schema.vendorProfiles.userId, schema.users.id))
    .where(whereClause);

  const vendors = await db
    .select({
      id: schema.vendorProfiles.id,
      businessName: schema.vendorProfiles.businessName,
      slug: schema.vendorProfiles.slug,
      category: schema.vendorProfiles.category,
      cities: schema.vendorProfiles.cities,
      trustTier: schema.vendorProfiles.trustTier,
      verificationStatus: schema.vendorProfiles.verificationStatus,
      isFeatured: schema.vendorProfiles.isFeatured,
      featuredRank: schema.vendorProfiles.featuredRank,
      minPrice: schema.vendorProfiles.minPrice,
      maxPrice: schema.vendorProfiles.maxPrice,
      coverImage: schema.vendorProfiles.coverImage,
      createdAt: schema.vendorProfiles.createdAt,
      userId: schema.vendorProfiles.userId,
      userFullName: schema.users.fullName,
      userEmail: schema.users.email,
      userPhone: schema.users.phone,
    })
    .from(schema.vendorProfiles)
    .leftJoin(schema.users, eq(schema.vendorProfiles.userId, schema.users.id))
    .where(whereClause)
    .orderBy(desc(schema.vendorProfiles.createdAt))
    .limit(limit)
    .offset(offset);

  return { total: totalResult?.count ?? 0, vendors };
}

export async function findAdminVendorById(id: string) {
  const [vendor] = await db
    .select({
      id: schema.vendorProfiles.id,
      businessName: schema.vendorProfiles.businessName,
      slug: schema.vendorProfiles.slug,
      category: schema.vendorProfiles.category,
      cities: schema.vendorProfiles.cities,
      description: schema.vendorProfiles.description,
      trustTier: schema.vendorProfiles.trustTier,
      verificationStatus: schema.vendorProfiles.verificationStatus,
      isFeatured: schema.vendorProfiles.isFeatured,
      featuredRank: schema.vendorProfiles.featuredRank,
      contactPhone: schema.vendorProfiles.contactPhone,
      contactEmail: schema.vendorProfiles.contactEmail,
      whatsappNumber: schema.vendorProfiles.whatsappNumber,
      socialLinks: schema.vendorProfiles.socialLinks,
      galleryImages: schema.vendorProfiles.galleryImages,
      coverImage: schema.vendorProfiles.coverImage,
      minPrice: schema.vendorProfiles.minPrice,
      maxPrice: schema.vendorProfiles.maxPrice,
      metadata: schema.vendorProfiles.metadata,
      createdAt: schema.vendorProfiles.createdAt,
      updatedAt: schema.vendorProfiles.updatedAt,
      userId: schema.vendorProfiles.userId,
      userFullName: schema.users.fullName,
      userEmail: schema.users.email,
      userPhone: schema.users.phone,
      userRole: schema.users.role,
    })
    .from(schema.vendorProfiles)
    .leftJoin(schema.users, eq(schema.vendorProfiles.userId, schema.users.id))
    .where(eq(schema.vendorProfiles.id, id));
  return vendor ?? null;
}

export async function updateAdminVendor(id: string, updates: Partial<typeof schema.vendorProfiles.$inferInsert>) {
  const [updated] = await db
    .update(schema.vendorProfiles)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(schema.vendorProfiles.id, id))
    .returning();
  return updated ?? null;
}

export async function fetchVendorForSync(vendorId: string) {
  return db.query.vendorProfiles.findMany({
    where: eq(schema.vendorProfiles.id, vendorId),
    with: { reviews: { columns: { rating: true } } },
    columns: {
      id: true, businessName: true, slug: true, category: true, cities: true,
      description: true, trustTier: true, isFeatured: true, coverImage: true,
      minPrice: true, maxPrice: true,
    },
    limit: 1,
  });
}

export async function fetchAllApprovedVendorsForSync() {
  return db.query.vendorProfiles.findMany({
    where: eq(schema.vendorProfiles.verificationStatus, 'approved'),
    with: { reviews: { columns: { rating: true } } },
    columns: {
      id: true, businessName: true, slug: true, category: true, cities: true,
      description: true, trustTier: true, isFeatured: true, coverImage: true,
      minPrice: true, maxPrice: true,
    },
  });
}

// ─── Featured ─────────────────────────────────────────────────────────────────

export async function findFeaturedVendors() {
  return db
    .select({
      id: schema.vendorProfiles.id,
      businessName: schema.vendorProfiles.businessName,
      slug: schema.vendorProfiles.slug,
      category: schema.vendorProfiles.category,
      cities: schema.vendorProfiles.cities,
      trustTier: schema.vendorProfiles.trustTier,
      verificationStatus: schema.vendorProfiles.verificationStatus,
      isFeatured: schema.vendorProfiles.isFeatured,
      featuredRank: schema.vendorProfiles.featuredRank,
      coverImage: schema.vendorProfiles.coverImage,
      minPrice: schema.vendorProfiles.minPrice,
      maxPrice: schema.vendorProfiles.maxPrice,
      createdAt: schema.vendorProfiles.createdAt,
      userFullName: schema.users.fullName,
      userEmail: schema.users.email,
    })
    .from(schema.vendorProfiles)
    .leftJoin(schema.users, eq(schema.vendorProfiles.userId, schema.users.id))
    .where(eq(schema.vendorProfiles.isFeatured, true))
    .orderBy(asc(schema.vendorProfiles.featuredRank));
}

export async function bulkUpdateFeatured(updates: Array<{ id: string; featuredRank: number; isFeatured: boolean }>) {
  return Promise.all(
    updates.map(({ id, featuredRank, isFeatured }) =>
      db.update(schema.vendorProfiles)
        .set({ isFeatured, featuredRank, updatedAt: new Date() })
        .where(eq(schema.vendorProfiles.id, id))
        .returning()
        .then(([r]) => r)
    )
  );
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

export async function findAdminBookings(opts: {
  status?: string;
  search?: string;
  page: number;
  limit: number;
}) {
  const { status, search, page, limit } = opts;
  const offset = (page - 1) * limit;
  const conditions = [];

  if (status) conditions.push(eq(schema.bookings.status, status as typeof schema.bookings.status._.data));
  if (search) {
    conditions.push(
      sql`(${schema.users.fullName} ILIKE ${`%${search}%`} OR ${schema.bookings.city} ILIKE ${`%${search}%`} OR ${schema.users.email} ILIKE ${`%${search}%`})`
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [totalResult] = await db
    .select({ count: count() })
    .from(schema.bookings)
    .leftJoin(schema.users, eq(schema.bookings.userId, schema.users.id))
    .where(whereClause);

  const bookings = await db
    .select({
      id: schema.bookings.id,
      eventType: schema.bookings.eventType,
      eventDate: schema.bookings.eventDate,
      city: schema.bookings.city,
      guestCount: schema.bookings.guestCount,
      status: schema.bookings.status,
      totalAmount: schema.bookings.totalAmount,
      tokenAmount: schema.bookings.tokenAmount,
      specialRequests: schema.bookings.specialRequests,
      createdAt: schema.bookings.createdAt,
      updatedAt: schema.bookings.updatedAt,
      userId: schema.bookings.userId,
      packageId: schema.bookings.packageId,
      userFullName: schema.users.fullName,
      userEmail: schema.users.email,
      userPhone: schema.users.phone,
    })
    .from(schema.bookings)
    .leftJoin(schema.users, eq(schema.bookings.userId, schema.users.id))
    .where(whereClause)
    .orderBy(desc(schema.bookings.createdAt))
    .limit(limit)
    .offset(offset);

  return { total: totalResult?.count ?? 0, bookings };
}

export async function findAdminBookingById(id: string) {
  const [booking] = await db
    .select({
      id: schema.bookings.id,
      eventType: schema.bookings.eventType,
      eventDate: schema.bookings.eventDate,
      city: schema.bookings.city,
      guestCount: schema.bookings.guestCount,
      status: schema.bookings.status,
      totalAmount: schema.bookings.totalAmount,
      tokenAmount: schema.bookings.tokenAmount,
      tokenPercentage: schema.bookings.tokenPercentage,
      specialRequests: schema.bookings.specialRequests,
      metadata: schema.bookings.metadata,
      createdAt: schema.bookings.createdAt,
      updatedAt: schema.bookings.updatedAt,
      userId: schema.bookings.userId,
      packageId: schema.bookings.packageId,
      userFullName: schema.users.fullName,
      userEmail: schema.users.email,
      userPhone: schema.users.phone,
    })
    .from(schema.bookings)
    .leftJoin(schema.users, eq(schema.bookings.userId, schema.users.id))
    .where(eq(schema.bookings.id, id));

  if (!booking) return null;

  const vendorBreakdown = await db
    .select({
      id: schema.bookingVendors.id,
      serviceCategory: schema.bookingVendors.serviceCategory,
      price: schema.bookingVendors.price,
      status: schema.bookingVendors.status,
      vendorNotes: schema.bookingVendors.vendorNotes,
      vendorId: schema.bookingVendors.vendorId,
      vendorBusinessName: schema.vendorProfiles.businessName,
      vendorSlug: schema.vendorProfiles.slug,
      vendorTrustTier: schema.vendorProfiles.trustTier,
      vendorCoverImage: schema.vendorProfiles.coverImage,
    })
    .from(schema.bookingVendors)
    .leftJoin(schema.vendorProfiles, eq(schema.bookingVendors.vendorId, schema.vendorProfiles.id))
    .where(eq(schema.bookingVendors.bookingId, id));

  const payments = await db.select().from(schema.payments).where(eq(schema.payments.bookingId, id));

  return { booking, vendorBreakdown, payments };
}

export async function updateAdminBooking(id: string, adminUserId: string, updates: { status?: string; adminNotes?: string }) {
  const [existing] = await db.select().from(schema.bookings).where(eq(schema.bookings.id, id));
  if (!existing) return null;

  const patch: Partial<typeof schema.bookings.$inferInsert> = { updatedAt: new Date() };
  if (updates.status !== undefined) patch.status = updates.status as typeof schema.bookings.status._.data;
  if (updates.adminNotes !== undefined) {
    const currentMetadata = (existing.metadata as Record<string, unknown>) ?? {};
    const existingNotes = (currentMetadata.adminNotes as Array<unknown>) ?? [];
    patch.metadata = {
      ...currentMetadata,
      adminNotes: [...existingNotes, { note: updates.adminNotes, addedBy: adminUserId, addedAt: new Date().toISOString() }],
    };
  }

  const [updated] = await db.update(schema.bookings).set(patch).where(eq(schema.bookings.id, id)).returning();
  return updated;
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function findAdminUsers(opts: {
  role?: string;
  search?: string;
  page: number;
  limit: number;
}) {
  const { role, search, page, limit } = opts;
  const offset = (page - 1) * limit;
  const conditions = [];

  if (role) conditions.push(eq(schema.users.role, role as 'user' | 'vendor' | 'admin'));
  if (search) {
    conditions.push(
      sql`(${schema.users.fullName} ILIKE ${`%${search}%`} OR ${schema.users.email} ILIKE ${`%${search}%`} OR ${schema.users.phone} ILIKE ${`%${search}%`})`
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [totalResult] = await db.select({ count: count() }).from(schema.users).where(whereClause);

  const users = await db
    .select({
      id: schema.users.id,
      fullName: schema.users.fullName,
      email: schema.users.email,
      phone: schema.users.phone,
      city: schema.users.city,
      role: schema.users.role,
      avatarUrl: schema.users.avatarUrl,
      createdAt: schema.users.createdAt,
      bookingCount: sql<number>`COUNT(DISTINCT ${schema.bookings.id})`,
    })
    .from(schema.users)
    .leftJoin(schema.bookings, eq(schema.users.id, schema.bookings.userId))
    .where(whereClause)
    .groupBy(schema.users.id)
    .orderBy(desc(schema.users.createdAt))
    .limit(limit)
    .offset(offset);

  return { total: totalResult?.count ?? 0, users };
}

export async function updateUserRole(userId: string, role: string) {
  const [existing] = await db.select().from(schema.users).where(eq(schema.users.id, userId));
  if (!existing) return null;

  const [updated] = await db
    .update(schema.users)
    .set({ role: role as 'user' | 'vendor' | 'admin', updatedAt: new Date() })
    .where(eq(schema.users.id, userId))
    .returning();
  return updated;
}

// ─── Packages ─────────────────────────────────────────────────────────────────

export async function findAllAdminPackages() {
  return db.select().from(schema.packages).orderBy(asc(schema.packages.sortOrder), asc(schema.packages.createdAt));
}

export async function findAdminPackageById(id: string) {
  const [pkg] = await db.select().from(schema.packages).where(eq(schema.packages.id, id));
  return pkg ?? null;
}

export async function createAdminPackage(data: {
  name: string; slug: string; celebrationType: string; tier: string;
  basePrice: number; guestRangeMin: number; guestRangeMax: number;
  description?: string | null; shortDescription?: string | null;
  coverImage?: string | null; services?: unknown[]; isActive: boolean; sortOrder: number;
}) {
  const [pkg] = await db.insert(schema.packages).values(data as typeof schema.packages.$inferInsert).returning();
  return pkg;
}

export async function updateAdminPackage(id: string, updates: Partial<typeof schema.packages.$inferInsert>) {
  const [updated] = await db
    .update(schema.packages)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(schema.packages.id, id))
    .returning();
  return updated;
}

// ─── Profile ──────────────────────────────────────────────────────────────────

export async function getAdminProfile(userId: string) {
  const [user] = await db
    .select({ id: schema.users.id, fullName: schema.users.fullName, email: schema.users.email, role: schema.users.role, createdAt: schema.users.createdAt, updatedAt: schema.users.updatedAt })
    .from(schema.users)
    .where(eq(schema.users.id, userId));
  return user ?? null;
}

export async function updateAdminProfile(userId: string, fullName: string) {
  const [updated] = await db
    .update(schema.users)
    .set({ fullName: fullName.trim(), updatedAt: new Date() })
    .where(eq(schema.users.id, userId))
    .returning({ id: schema.users.id, fullName: schema.users.fullName, email: schema.users.email, role: schema.users.role, createdAt: schema.users.createdAt, updatedAt: schema.users.updatedAt });
  return updated ?? null;
}

// ─── Analytics ────────────────────────────────────────────────────────────────

export async function getAnalytics() {
  const [
    [totalBookingsResult],
    [activeBookingsResult],
    [completedBookingsResult],
    [gmvResult],
    [totalVendorsResult],
    vendorStatusCounts,
    [totalUsersResult],
    funnelRows,
    recentBookings,
    monthlyGmvRaw,
  ] = await Promise.all([
    db.select({ count: count() }).from(schema.bookings),
    db.select({ count: count() }).from(schema.bookings)
      .where(sql`${schema.bookings.status} IN ('draft', 'vendor_selection', 'pending_payment', 'token_paid', 'confirmed', 'event_day')`),
    db.select({ count: count() }).from(schema.bookings)
      .where(eq(schema.bookings.status, 'completed')),
    db.select({ total: sum(schema.payments.amount) }).from(schema.payments)
      .where(eq(schema.payments.status, 'completed')),
    db.select({ count: count() }).from(schema.vendorProfiles),
    db.select({ status: schema.vendorProfiles.verificationStatus, count: count() })
      .from(schema.vendorProfiles)
      .groupBy(schema.vendorProfiles.verificationStatus),
    db.select({ count: count() }).from(schema.users),
    db.select({ status: schema.bookings.status, count: count() })
      .from(schema.bookings)
      .where(sql`${schema.bookings.status} IN ('draft', 'vendor_selection', 'pending_payment', 'token_paid', 'confirmed', 'completed')`)
      .groupBy(schema.bookings.status),
    db.select({
        id: schema.bookings.id,
        eventType: schema.bookings.eventType,
        eventDate: schema.bookings.eventDate,
        city: schema.bookings.city,
        guestCount: schema.bookings.guestCount,
        status: schema.bookings.status,
        totalAmount: schema.bookings.totalAmount,
        createdAt: schema.bookings.createdAt,
        userName: schema.users.fullName,
        userEmail: schema.users.email,
      })
      .from(schema.bookings)
      .leftJoin(schema.users, eq(schema.bookings.userId, schema.users.id))
      .orderBy(desc(schema.bookings.createdAt))
      .limit(5),
    db.select({
        month: sql<string>`TO_CHAR(${schema.payments.createdAt}, 'Mon YYYY')`,
        monthNum: sql<string>`TO_CHAR(${schema.payments.createdAt}, 'YYYY-MM')`,
        gmv: sum(schema.payments.amount),
      })
      .from(schema.payments)
      .where(and(eq(schema.payments.status, 'completed'), gte(schema.payments.createdAt, sql`NOW() - INTERVAL '12 months'`)))
      .groupBy(sql`TO_CHAR(${schema.payments.createdAt}, 'Mon YYYY')`, sql`TO_CHAR(${schema.payments.createdAt}, 'YYYY-MM')`)
      .orderBy(sql`TO_CHAR(${schema.payments.createdAt}, 'YYYY-MM')`),
  ]);

  const vendorStatusMap = Object.fromEntries(vendorStatusCounts.map((r) => [r.status, r.count]));

  const funnelStatuses = ['draft', 'vendor_selection', 'pending_payment', 'token_paid', 'confirmed', 'completed'] as const;
  const conversionFunnel: Record<string, number> = Object.fromEntries(funnelStatuses.map((s) => [s, 0]));
  for (const row of funnelRows) conversionFunnel[row.status] = row.count;

  return {
    totalBookings: totalBookingsResult?.count ?? 0,
    activeBookings: activeBookingsResult?.count ?? 0,
    completedBookings: completedBookingsResult?.count ?? 0,
    gmv: Number(gmvResult?.total ?? 0),
    totalVendors: totalVendorsResult?.count ?? 0,
    pendingVendors: vendorStatusMap['pending'] ?? 0,
    approvedVendors: vendorStatusMap['approved'] ?? 0,
    totalUsers: totalUsersResult?.count ?? 0,
    conversionFunnel,
    recentBookings,
    monthlyGmv: monthlyGmvRaw.map((row) => ({ month: row.month, gmv: Number(row.gmv ?? 0) })),
  };
}
