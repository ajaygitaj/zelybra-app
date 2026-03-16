import { NextRequest, NextResponse } from 'next/server';
import { createHmac } from 'crypto';
import { db, payments, bookings, vendorAvailability, bookingVendors } from '@/db';
import { and, eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { verifyPaymentSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      booking_id,
    } = parsed.data;

    // Verify HMAC-SHA256 signature
    const secret = process.env.RAZORPAY_KEY_SECRET!;
    const expectedSig = createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSig !== razorpay_signature) {
      return NextResponse.json(
        { error: 'Payment signature verification failed' },
        { status: 400 },
      );
    }

    // Find payment record
    const payment = await db.query.payments.findFirst({
      where: and(
        eq(payments.gatewayOrderId, razorpay_order_id),
        eq(payments.bookingId, booking_id),
      ),
      columns: { id: true, status: true },
    });

    if (!payment) {
      return NextResponse.json({ error: 'Payment record not found' }, { status: 404 });
    }

    if (payment.status === 'completed') {
      return NextResponse.json({ message: 'Payment already verified', booking_id });
    }

    // Update payment
    await db
      .update(payments)
      .set({
        status: 'completed',
        gatewayPaymentId: razorpay_payment_id,
        gatewaySignature: razorpay_signature,
        paidAt: new Date(),
      })
      .where(eq(payments.id, payment.id));

    // Update booking status
    await db
      .update(bookings)
      .set({ status: 'token_paid', updatedAt: new Date() })
      .where(eq(bookings.id, booking_id));

    // Block vendor availability for the event date
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, booking_id),
      columns: { eventDate: true },
      with: { vendors: { columns: { vendorId: true } } },
    });

    if (booking?.eventDate) {
      for (const bv of booking.vendors) {
        await db
          .insert(vendorAvailability)
          .values({
            vendorId: bv.vendorId,
            date: booking.eventDate,
            status: 'booked',
            bookingId: booking_id,
          })
          .onConflictDoUpdate({
            target: [vendorAvailability.vendorId, vendorAvailability.date],
            set: { status: 'booked', bookingId: booking_id },
          });
      }
    }

    return NextResponse.json({
      message: 'Payment verified successfully',
      booking_id,
      payment_id: razorpay_payment_id,
    });
  } catch (err) {
    console.error('[POST /api/payments/verify]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
