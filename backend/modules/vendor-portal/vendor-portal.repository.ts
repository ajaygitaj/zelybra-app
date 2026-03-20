/**
 * Vendor Portal Repository — vendor-scoped DB queries.
 */
import { db } from '@/db';
import * as schema from '@/db/schema';
import { and, asc, desc, eq, min, ne, sum, count, sql } from 'drizzle-orm';

// ─── Profile ─────────────────────────────────────────────────────────────────

export async function getVendorProfileByUserId(userId: string) {
  const rows = await db.select().from(schema.vendorProfiles).where(eq(schema.vendorProfiles.userId, userId)).limit(1);
  return rows[0] ?? null;
}

export async function updateVendorProfile(userId: string, data: {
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
  const existing = await db
    .select({ id: schema.vendorProfiles.id, metadata: schema.vendorProfiles.metadata })
    .from(schema.vendorProfiles)
    .where(eq(schema.vendorProfiles.userId, userId))
    .limit(1);

  if (!existing.length) return null;
  const existingMeta = (existing[0].metadata as Record<string, unknown>) ?? {};

  await db.update(schema.vendorProfiles).set({
    businessName: data.businessName,
    description: data.description ?? null,
    cities: data.city ? [data.city] : [],
    contactPhone: data.mobile,
    whatsappNumber: data.whatsappNumber ?? null,
    contactEmail: data.email,
    minPrice: data.basicPrice ?? 0,
    maxPrice: data.maxPrice != null && data.maxPrice !== 0 ? Number(data.maxPrice) : null,
    category: data.category ? [data.category] : [],
    coverImage: data.coverImage || null,
    galleryImages: Array.isArray(data.galleryImages) ? data.galleryImages : [],
    socialLinks: data.socialLinks ?? {},
    metadata: { ...existingMeta, address: data.address, establishedYear: data.establishedYear, capacity: data.capacity },
    updatedAt: new Date(),
  }).where(eq(schema.vendorProfiles.userId, userId));

  return true;
}

// ─── Services ─────────────────────────────────────────────────────────────────

export async function getVendorServices(vendorId: string) {
  return db.select().from(schema.vendorServices).where(eq(schema.vendorServices.vendorId, vendorId)).orderBy(desc(schema.vendorServices.createdAt));
}

export async function getServiceById(id: string, vendorId: string) {
  const rows = await db.select().from(schema.vendorServices)
    .where(and(eq(schema.vendorServices.id, id), eq(schema.vendorServices.vendorId, vendorId))).limit(1);
  return rows[0] ?? null;
}

export async function createService(vendorId: string, data: {
  name: string; description?: string; category?: string; city?: string;
  basePrice: number; pricePerGuest?: number | null; imageUrl?: string | null;
  inclusions?: string[]; exclusions?: string[]; isActive?: boolean;
}) {
  const [created] = await db.insert(schema.vendorServices).values({
    vendorId,
    serviceName: data.name,
    description: data.description || null,
    category: data.category ?? '',
    city: data.city ?? '',
    basePrice: Math.round(Number(data.basePrice)) || 0,
    pricePerGuest: data.pricePerGuest != null ? Math.round(Number(data.pricePerGuest)) : null,
    imageUrl: data.imageUrl || null,
    inclusions: data.inclusions ?? [],
    exclusions: data.exclusions ?? [],
    isActive: data.isActive !== false,
  }).returning({ id: schema.vendorServices.id });
  return created;
}

export async function updateService(id: string, vendorId: string, data: {
  name?: string; description?: string; category?: string; city?: string;
  basePrice?: number; pricePerGuest?: number | null; imageUrl?: string | null;
  inclusions?: string[]; exclusions?: string[]; isActive?: boolean;
}) {
  const rows = await db.update(schema.vendorServices).set({
    ...(data.name !== undefined && { serviceName: data.name }),
    description: data.description || null,
    basePrice: Math.round(Number(data.basePrice)) || 0,
    pricePerGuest: data.pricePerGuest != null ? Math.round(Number(data.pricePerGuest)) : null,
    inclusions: data.inclusions ?? [],
    exclusions: data.exclusions ?? [],
    isActive: data.isActive !== false,
    category: data.category ?? '',
    city: data.city ?? '',
    imageUrl: data.imageUrl || null,
  }).where(and(eq(schema.vendorServices.id, id), eq(schema.vendorServices.vendorId, vendorId)))
    .returning({ id: schema.vendorServices.id });
  return rows.length > 0;
}

export async function deleteService(id: string, vendorId: string) {
  const rows = await db.delete(schema.vendorServices)
    .where(and(eq(schema.vendorServices.id, id), eq(schema.vendorServices.vendorId, vendorId)))
    .returning({ id: schema.vendorServices.id });
  return rows.length > 0;
}

/** Recalculate and persist vendorProfiles.minPrice from active services */
export async function syncVendorPricing(vendorId: string) {
  const result = await db
    .select({ minPrice: min(schema.vendorServices.basePrice) })
    .from(schema.vendorServices)
    .where(and(eq(schema.vendorServices.vendorId, vendorId), eq(schema.vendorServices.isActive, true)));
  const computed = result[0]?.minPrice ?? 0;
  await db.update(schema.vendorProfiles).set({ minPrice: computed, updatedAt: new Date() }).where(eq(schema.vendorProfiles.id, vendorId));
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

export async function getVendorBookingList(vendorId: string) {
  return db.select({
    id: schema.bookingVendors.id,
    bookingId: schema.bookingVendors.bookingId,
    vendorStatus: schema.bookingVendors.status,
    vendorNotes: schema.bookingVendors.vendorNotes,
    price: schema.bookingVendors.price,
    serviceCategory: schema.bookingVendors.serviceCategory,
    eventType: schema.bookings.eventType,
    eventDate: schema.bookings.eventDate,
    city: schema.bookings.city,
    guestCount: schema.bookings.guestCount,
    totalAmount: schema.bookings.totalAmount,
    tokenAmount: schema.bookings.tokenAmount,
    specialRequests: schema.bookings.specialRequests,
    bookingCreatedAt: schema.bookings.createdAt,
    clientName: schema.users.fullName,
  })
    .from(schema.bookingVendors)
    .innerJoin(schema.bookings, eq(schema.bookingVendors.bookingId, schema.bookings.id))
    .innerJoin(schema.users, eq(schema.bookings.userId, schema.users.id))
    .where(eq(schema.bookingVendors.vendorId, vendorId))
    .orderBy(desc(schema.bookings.createdAt));
}

// ─── Stats ─────────────────────────────────────────────────────────────────────

export async function getVendorStats(vendorId: string) {
  const [activeResult, pendingResult, earningsResult, listingsResult] = await Promise.all([
    db.select({ count: count(schema.bookingVendors.id) }).from(schema.bookingVendors)
      .where(and(eq(schema.bookingVendors.vendorId, vendorId), eq(schema.bookingVendors.status, 'accepted'))),
    db.select({ count: count(schema.bookingVendors.id) }).from(schema.bookingVendors)
      .where(and(eq(schema.bookingVendors.vendorId, vendorId), eq(schema.bookingVendors.status, 'pending'))),
    db.select({ total: sum(schema.bookingVendors.price) }).from(schema.bookingVendors)
      .where(and(eq(schema.bookingVendors.vendorId, vendorId), eq(schema.bookingVendors.status, 'confirmed'))),
    db.select({ count: count(schema.vendorServices.id) }).from(schema.vendorServices)
      .where(and(eq(schema.vendorServices.vendorId, vendorId), eq(schema.vendorServices.isActive, true))),
  ]);
  return {
    activeBookings: Number(activeResult[0]?.count ?? 0),
    pendingRequests: Number(pendingResult[0]?.count ?? 0),
    totalEarnings: Number(earningsResult[0]?.total ?? 0),
    totalListings: Number(listingsResult[0]?.count ?? 0),
  };
}

// ─── Financials ─────────────────────────────────────────────────────────────

export async function getVendorFinancials(vendorId: string) {
  const [confirmedResult, pendingResult, transactions] = await Promise.all([
    db.select({ total: sum(schema.bookingVendors.price) }).from(schema.bookingVendors)
      .where(and(eq(schema.bookingVendors.vendorId, vendorId), eq(schema.bookingVendors.status, 'confirmed'))),
    db.select({ total: sum(schema.bookingVendors.price) }).from(schema.bookingVendors)
      .where(and(eq(schema.bookingVendors.vendorId, vendorId), eq(schema.bookingVendors.status, 'accepted'))),
    db.select({
      bookingId: schema.bookingVendors.bookingId,
      clientName: schema.users.fullName,
      eventType: schema.bookings.eventType,
      eventDate: schema.bookings.eventDate,
      amount: schema.bookingVendors.price,
      status: schema.bookingVendors.status,
      tokenReceived: schema.bookings.tokenAmount,
    })
      .from(schema.bookingVendors)
      .innerJoin(schema.bookings, eq(schema.bookingVendors.bookingId, schema.bookings.id))
      .innerJoin(schema.users, eq(schema.bookings.userId, schema.users.id))
      .where(eq(schema.bookingVendors.vendorId, vendorId))
      .orderBy(desc(schema.bookings.createdAt))
      .limit(20),
  ]);

  return {
    totalConfirmedEarnings: Number(confirmedResult[0]?.total ?? 0),
    totalPendingEarnings: Number(pendingResult[0]?.total ?? 0),
    recentTransactions: transactions,
  };
}

// ─── Conversations ─────────────────────────────────────────────────────────────

export async function getOrCreateConversation(customerUserId: string, vendorProfileId: string) {
  // Try to find existing conversation
  const existing = await db
    .select({ id: schema.conversations.id })
    .from(schema.conversations)
    .where(and(
      eq(schema.conversations.customerUserId, customerUserId),
      eq(schema.conversations.vendorProfileId, vendorProfileId),
    ))
    .limit(1);

  if (existing[0]) return existing[0].id;

  // Create new
  const [created] = await db
    .insert(schema.conversations)
    .values({ customerUserId, vendorProfileId })
    .returning({ id: schema.conversations.id });
  return created.id;
}

export async function getUserConversationList(customerUserId: string) {
  const convos = await db
    .select({
      conversationId: schema.conversations.id,
      vendorName: schema.vendorProfiles.businessName,
      vendorAvatarUrl: schema.vendorProfiles.coverImage,
      updatedAt: schema.conversations.updatedAt,
    })
    .from(schema.conversations)
    .innerJoin(schema.vendorProfiles, eq(schema.conversations.vendorProfileId, schema.vendorProfiles.id))
    .where(eq(schema.conversations.customerUserId, customerUserId))
    .orderBy(desc(schema.conversations.updatedAt));

  if (!convos.length) return [];

  const convoIds = convos.map((c) => c.conversationId);

  const unreadCounts = await db
    .select({ conversationId: schema.messages.conversationId, unreadCount: count(schema.messages.id) })
    .from(schema.messages)
    .where(and(
      sql`${schema.messages.conversationId} IN (${sql.join(convoIds.map((id) => sql`${id}`), sql`, `)})`,
      ne(schema.messages.senderId, customerUserId),
      eq(schema.messages.isRead, false),
    ))
    .groupBy(schema.messages.conversationId);

  const lastMessages = await db
    .select({ conversationId: schema.messages.conversationId, content: schema.messages.content })
    .from(schema.messages)
    .where(sql`${schema.messages.conversationId} IN (${sql.join(convoIds.map((id) => sql`${id}`), sql`, `)})`)
    .orderBy(desc(schema.messages.createdAt));

  const unreadMap = new Map<string, number>();
  for (const row of unreadCounts) unreadMap.set(row.conversationId, Number(row.unreadCount));

  const lastMessageMap = new Map<string, string>();
  for (const row of lastMessages) {
    if (!lastMessageMap.has(row.conversationId)) lastMessageMap.set(row.conversationId, row.content);
  }

  return convos.map((c) => ({
    conversationId: c.conversationId,
    vendorName: c.vendorName,
    vendorAvatarUrl: c.vendorAvatarUrl ?? null,
    lastMessage: lastMessageMap.get(c.conversationId) ?? null,
    unreadCount: unreadMap.get(c.conversationId) ?? 0,
    updatedAt: c.updatedAt,
  }));
}

export async function getVendorConversationList(vendorProfileId: string, vendorUserId: string) {
  const convos = await db
    .select({
      conversationId: schema.conversations.id,
      customerName: schema.users.fullName,
      customerPhone: schema.users.phone,
      customerEmail: schema.users.email,
      updatedAt: schema.conversations.updatedAt,
    })
    .from(schema.conversations)
    .innerJoin(schema.users, eq(schema.conversations.customerUserId, schema.users.id))
    .where(eq(schema.conversations.vendorProfileId, vendorProfileId))
    .orderBy(desc(schema.conversations.updatedAt));

  if (!convos.length) return [];

  const convoIds = convos.map((c) => c.conversationId);

  const unreadCounts = await db
    .select({ conversationId: schema.messages.conversationId, unreadCount: count(schema.messages.id) })
    .from(schema.messages)
    .where(and(
      sql`${schema.messages.conversationId} IN (${sql.join(convoIds.map((id) => sql`${id}`), sql`, `)})`,
      ne(schema.messages.senderId, vendorUserId),
      eq(schema.messages.isRead, false),
    ))
    .groupBy(schema.messages.conversationId);

  const lastMessages = await db
    .select({ conversationId: schema.messages.conversationId, content: schema.messages.content })
    .from(schema.messages)
    .where(sql`${schema.messages.conversationId} IN (${sql.join(convoIds.map((id) => sql`${id}`), sql`, `)})`)
    .orderBy(desc(schema.messages.createdAt));

  const unreadMap = new Map<string, number>();
  for (const row of unreadCounts) unreadMap.set(row.conversationId, Number(row.unreadCount));

  const lastMessageMap = new Map<string, string>();
  for (const row of lastMessages) {
    if (!lastMessageMap.has(row.conversationId)) lastMessageMap.set(row.conversationId, row.content);
  }

  return convos.map((c) => ({
    conversationId: c.conversationId,
    customerName: c.customerName,
    customerPhone: c.customerPhone ?? null,
    customerEmail: c.customerEmail ?? null,
    lastMessage: lastMessageMap.get(c.conversationId) ?? null,
    unreadCount: unreadMap.get(c.conversationId) ?? 0,
    updatedAt: c.updatedAt,
  }));
}

export async function getConversationMessages(conversationId: string) {
  return db
    .select({
      id: schema.messages.id,
      senderId: schema.messages.senderId,
      senderName: schema.users.fullName,
      content: schema.messages.content,
      isRead: schema.messages.isRead,
      createdAt: schema.messages.createdAt,
    })
    .from(schema.messages)
    .innerJoin(schema.users, eq(schema.messages.senderId, schema.users.id))
    .where(eq(schema.messages.conversationId, conversationId))
    .orderBy(asc(schema.messages.createdAt));
}

export async function checkUserConversationAccess(conversationId: string, userId: string) {
  const rows = await db
    .select({ id: schema.conversations.id })
    .from(schema.conversations)
    .where(and(eq(schema.conversations.id, conversationId), eq(schema.conversations.customerUserId, userId)))
    .limit(1);
  return rows.length > 0;
}

export async function checkVendorConversationAccess(conversationId: string, vendorProfileId: string) {
  const rows = await db
    .select({ id: schema.conversations.id })
    .from(schema.conversations)
    .where(and(eq(schema.conversations.id, conversationId), eq(schema.conversations.vendorProfileId, vendorProfileId)))
    .limit(1);
  return rows.length > 0;
}

export async function insertConversationMessage(conversationId: string, senderId: string, content: string) {
  const [msg] = await db
    .insert(schema.messages)
    .values({ conversationId, senderId, content: content.trim(), messageType: 'text', isRead: false })
    .returning();
  // Bump updatedAt on conversation for sort order
  await db
    .update(schema.conversations)
    .set({ updatedAt: new Date() })
    .where(eq(schema.conversations.id, conversationId));
  return msg;
}

export async function markConversationRead(conversationId: string, excludeSenderId: string) {
  await db
    .update(schema.messages)
    .set({ isRead: true })
    .where(and(eq(schema.messages.conversationId, conversationId), ne(schema.messages.senderId, excludeSenderId)));
}

// ─── Setup ─────────────────────────────────────────────────────────────────────

export async function vendorProfileExists(userId: string) {
  const rows = await db.select({ id: schema.vendorProfiles.id }).from(schema.vendorProfiles)
    .where(eq(schema.vendorProfiles.userId, userId)).limit(1);
  return rows.length > 0;
}

export async function createVendorProfile(userId: string, businessName: string, slug: string, category?: string, city?: string, email?: string | null) {
  await db.update(schema.users).set({ role: 'vendor' }).where(eq(schema.users.id, userId));
  await db.insert(schema.vendorProfiles).values({
    userId, businessName: businessName.trim(), slug,
    category: category ? [category] : [],
    cities: city ? [city] : [],
    contactEmail: email ?? undefined,
  });
}

export async function isSlugTaken(slug: string) {
  const rows = await db.select({ id: schema.vendorProfiles.id }).from(schema.vendorProfiles)
    .where(eq(schema.vendorProfiles.slug, slug)).limit(1);
  return rows.length > 0;
}
