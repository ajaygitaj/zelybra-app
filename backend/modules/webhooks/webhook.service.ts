/**
 * Webhook Service — Razorpay webhook event handling.
 */
import { createHmac } from 'crypto';
import { env } from '@/backend/config/env';
import { db } from '@/db';
import { payments, bookings } from '@/db/schema';
import { and, eq } from 'drizzle-orm';

export function verifyWebhookSignature(body: string, signature: string): boolean {
  const secret = env.razorpayWebhookSecret;
  if (!secret) return true; // Skip verification in dev if not configured
  const expected = createHmac('sha256', secret).update(body).digest('hex');
  return expected === signature;
}

export interface RazorpayWebhookEvent {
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

export async function handleWebhookEvent(event: RazorpayWebhookEvent) {
  const entity = event.payload?.payment?.entity;

  switch (event.event) {
    case 'payment.captured': {
      if (!entity) break;
      await db
        .update(payments)
        .set({ status: 'completed', gatewayPaymentId: entity.id, paidAt: new Date() })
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
}
