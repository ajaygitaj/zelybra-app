import { NextRequest, NextResponse } from 'next/server';
import { createHmac } from 'crypto';
import { db, payments, bookings } from '@/db';
import { and, eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

interface RazorpayWebhookEvent {
  event: string;
  payload: {
    payment: {
      entity: {
        id: string;
        order_id: string;
        status: string;
        amount: number;
        notes?: Record<string, string>;
      };
    };
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('x-razorpay-signature');

    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
    }

    // Verify webhook signature
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (webhookSecret) {
      const expected = createHmac('sha256', webhookSecret).update(body).digest('hex');
      if (expected !== signature) {
        return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
      }
    }

    const event = JSON.parse(body) as RazorpayWebhookEvent;
    const entity = event.payload?.payment?.entity;

    switch (event.event) {
      case 'payment.captured': {
        if (!entity) break;

        await db
          .update(payments)
          .set({
            status: 'completed',
            gatewayPaymentId: entity.id,
            paidAt: new Date(),
          })
          .where(eq(payments.gatewayOrderId, entity.order_id));

        const bookingId = entity.notes?.booking_id;
        if (bookingId) {
          await db
            .update(bookings)
            .set({ status: 'token_paid', updatedAt: new Date() })
            .where(and(eq(bookings.id, bookingId), eq(bookings.status, 'pending_payment')));
        }
        break;
      }

      case 'payment.failed': {
        if (!entity) break;
        await db
          .update(payments)
          .set({ status: 'failed' })
          .where(eq(payments.gatewayOrderId, entity.order_id));
        break;
      }

      default:
        console.log('[Razorpay Webhook] Unhandled event:', event.event);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('[POST /api/webhooks/razorpay]', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
