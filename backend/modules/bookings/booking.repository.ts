/**
 * Booking Repository — Drizzle queries for bookings and bookingVendors.
 */
import { db } from '@/db';
import { bookings, bookingVendors, vendorAvailability, vendorProfiles } from '@/db/schema';
import { and, eq, inArray } from 'drizzle-orm';
import type { CreateBookingInput, UpdateBookingInput } from '@/backend/validators/booking.validator';

export async function getUserBookings(userId: string) {
  return db.query.bookings.findMany({
    where: eq(bookings.userId, userId),
    with: { vendors: { with: { vendor: true } }, package: true },
    orderBy: (b, { desc }) => [desc(b.createdAt)],
  });
}

export async function getVendorBookings(vendorId: string) {
  const bvEntries = await db
    .select({ bookingId: bookingVendors.bookingId })
    .from(bookingVendors)
    .where(eq(bookingVendors.vendorId, vendorId));

  const bookingIds = bvEntries.map((e) => e.bookingId);
  if (!bookingIds.length) return [];

  return db.query.bookings.findMany({
    where: inArray(bookings.id, bookingIds),
    with: { vendors: { with: { vendor: true } }, package: true },
    orderBy: (b, { desc }) => [desc(b.createdAt)],
  });
}

export async function findBookingById(id: string) {
  return db.query.bookings.findFirst({
    where: eq(bookings.id, id),
    with: { vendors: { with: { vendor: true } }, package: true, payments: true },
  });
}

export async function checkVendorConflicts(vendorIds: string[], eventDate: string) {
  return db
    .select({ vendorId: vendorAvailability.vendorId })
    .from(vendorAvailability)
    .where(
      and(
        inArray(vendorAvailability.vendorId, vendorIds),
        eq(vendorAvailability.date, eventDate),
        inArray(vendorAvailability.status, ['booked', 'blocked']),
      ),
    );
}

export async function createBooking(data: {
  userId: string;
  packageId?: string | null;
  eventType: string;
  eventDate: string;
  city: string;
  guestCount: number;
  totalAmount: number;
  tokenAmount: number;
  tokenPercentage: number;
  specialRequests?: string | null;
  vendorSelections: Array<{ vendor_id: string; service_category: string; price: number }>;
}) {
  const [booking] = await db
    .insert(bookings)
    .values({
      userId: data.userId,
      packageId: data.packageId ?? null,
      eventType: data.eventType,
      eventDate: data.eventDate,
      city: data.city,
      guestCount: data.guestCount,
      status: 'pending_payment',
      totalAmount: data.totalAmount,
      tokenAmount: data.tokenAmount,
      tokenPercentage: data.tokenPercentage,
      specialRequests: data.specialRequests ?? null,
    })
    .returning();

  await db.insert(bookingVendors).values(
    data.vendorSelections.map((v) => ({
      bookingId: booking.id,
      vendorId: v.vendor_id,
      serviceCategory: v.service_category,
      price: v.price,
      status: 'pending' as const,
    })),
  );

  return booking;
}

export async function updateBooking(id: string, data: UpdateBookingInput) {
  const [updated] = await db
    .update(bookings)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(bookings.id, id))
    .returning();
  return updated;
}

export async function findBookingOwner(id: string) {
  const result = await db.query.bookings.findFirst({
    where: eq(bookings.id, id),
    columns: { userId: true, status: true },
  });
  return result ?? null;
}

export async function getVendorProfileByUserId(userId: string) {
  return db.query.vendorProfiles.findFirst({
    where: eq(vendorProfiles.userId, userId),
    columns: { id: true },
  });
}
