/**
 * Payment Repository — payments table queries.
 */
import { db } from '@/db';
import { payments, bookings, bookingVendors, vendorAvailability } from '@/db/schema';
import { and, eq } from 'drizzle-orm';

export async function findPendingTokenPayment(bookingId: string) {
  return db.query.payments.findFirst({
    where: and(eq(payments.bookingId, bookingId), eq(payments.status, 'pending'), eq(payments.type, 'token')),
    columns: { id: true, gatewayOrderId: true },
  });
}

export async function findBookingForPayment(bookingId: string, userId: string) {
  return db.query.bookings.findFirst({
    where: and(eq(bookings.id, bookingId), eq(bookings.userId, userId)),
    columns: { id: true, userId: true, tokenAmount: true, status: true },
  });
}

export async function createPaymentRecord(data: {
  bookingId: string;
  amount: number;
  type: 'token';
  status: 'pending';
  gateway: string;
  gatewayOrderId: string;
}) {
  const [payment] = await db.insert(payments).values(data).returning();
  return payment;
}

export async function findPaymentByOrderId(orderId: string, bookingId: string) {
  return db.query.payments.findFirst({
    where: and(eq(payments.gatewayOrderId, orderId), eq(payments.bookingId, bookingId)),
    columns: { id: true, status: true },
  });
}

export async function markPaymentCompleted(
  paymentId: string,
  gatewayPaymentId: string,
  gatewaySignature: string,
) {
  await db.update(payments)
    .set({ status: 'completed', gatewayPaymentId, gatewaySignature, paidAt: new Date() })
    .where(eq(payments.id, paymentId));
}

export async function updateBookingToTokenPaid(bookingId: string) {
  await db.update(bookings).set({ status: 'token_paid', updatedAt: new Date() }).where(eq(bookings.id, bookingId));
}

export async function blockVendorDatesOnPayment(bookingId: string) {
  const booking = await db.query.bookings.findFirst({
    where: eq(bookings.id, bookingId),
    columns: { eventDate: true },
    with: { vendors: { columns: { vendorId: true } } },
  });

  if (!booking?.eventDate) return;

  for (const bv of booking.vendors) {
    await db
      .insert(vendorAvailability)
      .values({ vendorId: bv.vendorId, date: booking.eventDate, status: 'booked', bookingId })
      .onConflictDoUpdate({
        target: [vendorAvailability.vendorId, vendorAvailability.date],
        set: { status: 'booked', bookingId },
      });
  }
}
