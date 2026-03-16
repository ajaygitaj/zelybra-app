import { NextRequest, NextResponse } from 'next/server';
import { db, bookings, payments } from '@/db';
import { and, eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { createOrderSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = session.user.id;
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { booking_id } = parsed.data;

    // Fetch booking
    const booking = await db.query.bookings.findFirst({
      where: and(eq(bookings.id, booking_id), eq(bookings.userId, userId)),
      columns: { id: true, userId: true, tokenAmount: true, status: true },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (!['pending_payment', 'draft'].includes(booking.status)) {
      return NextResponse.json(
        { error: 'Booking is not in a payable state' },
        { status: 409 },
      );
    }

    // Return existing pending order if available
    const existingPayment = await db.query.payments.findFirst({
      where: and(
        eq(payments.bookingId, booking_id),
        eq(payments.status, 'pending'),
        eq(payments.type, 'token'),
      ),
      columns: { id: true, gatewayOrderId: true },
    });

    if (existingPayment?.gatewayOrderId) {
      return NextResponse.json({
        order_id: existingPayment.gatewayOrderId,
        amount: booking.tokenAmount,
        currency: 'INR',
        payment_id: existingPayment.id,
        key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      });
    }

    // Create Razorpay order
    const Razorpay = (await import('razorpay')).default;
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    const order = await razorpay.orders.create({
      amount: booking.tokenAmount * 100, // paise
      currency: 'INR',
      receipt: `booking_${booking_id.slice(0, 8)}`,
      notes: { booking_id, user_id: userId, type: 'token' },
    });

    // Record payment
    const [payment] = await db
      .insert(payments)
      .values({
        bookingId: booking_id,
        amount: booking.tokenAmount,
        type: 'token',
        status: 'pending',
        gateway: 'razorpay',
        gatewayOrderId: order.id,
      })
      .returning();

    return NextResponse.json({
      order_id: order.id,
      amount: booking.tokenAmount,
      currency: 'INR',
      payment_id: payment.id,
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('[POST /api/payments/create-order]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
