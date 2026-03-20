/**
 * Webhook Controller
 *
 * Routes handled:
 *   POST /api/webhooks/razorpay
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
import { verifyWebhookSignature, handleWebhookEvent, type RazorpayWebhookEvent } from './webhook.service';

export const WebhookController = {
  async razorpay(req: NextRequest) {
    try {
      const body = await req.text();
      const signature = req.headers.get('x-razorpay-signature');
      if (!signature) return ApiResponse.error('Missing signature', 400);

      if (!verifyWebhookSignature(body, signature)) {
        return ApiResponse.error('Invalid signature', 400);
      }

      const event = JSON.parse(body) as RazorpayWebhookEvent;
      await handleWebhookEvent(event);
      return ApiResponse.ok({ received: true });
    } catch (err) {
      console.error('[POST /api/webhooks/razorpay]', err);
      return ApiResponse.error('Webhook processing failed', 500);
    }
  },
};
