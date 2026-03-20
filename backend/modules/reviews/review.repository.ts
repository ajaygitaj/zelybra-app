/**
 * Review Repository — reviews table queries.
 */
import { db } from '@/db';
import * as schema from '@/db/schema';
import { and, eq, inArray } from 'drizzle-orm';

export async function findEligibleBooking(vendorId: string, userId: string) {
  return db
    .select({ bookingId: schema.bookingVendors.bookingId })
    .from(schema.bookingVendors)
    .innerJoin(schema.bookings, eq(schema.bookings.id, schema.bookingVendors.bookingId))
    .where(
      and(
        eq(schema.bookingVendors.vendorId, vendorId),
        eq(schema.bookings.userId, userId),
        inArray(schema.bookings.status, ['token_paid', 'confirmed', 'event_day', 'completed']),
      ),
    )
    .limit(1);
}

export async function findExistingReview(bookingId: string, vendorId: string) {
  return db
    .select({ id: schema.reviews.id })
    .from(schema.reviews)
    .where(and(eq(schema.reviews.bookingId, bookingId), eq(schema.reviews.vendorId, vendorId)))
    .limit(1);
}

export async function insertReview(data: {
  bookingId: string;
  vendorId: string;
  userId: string;
  rating: number;
  comment: string;
  title?: string | null;
}) {
  const [review] = await db
    .insert(schema.reviews)
    .values({ ...data, title: data.title ?? null, isVerified: false })
    .returning({ id: schema.reviews.id, rating: schema.reviews.rating, comment: schema.reviews.comment });
  return review;
}
