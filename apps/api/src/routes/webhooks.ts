import { Hono } from 'hono';
import { verifyWebhookSignature, handleWebhookEvent } from '@/backend/modules/webhooks/webhook.service';
import type { RazorpayWebhookEvent } from '@/backend/modules/webhooks/webhook.service';

export const webhookRoutes = new Hono();

// POST /api/webhooks/razorpay
// Note: intentionally no CORS or auth middleware — Razorpay sends raw webhooks
webhookRoutes.post('/razorpay', async (c) => {
  try {
    const body = await c.req.text();
    const signature = c.req.header('x-razorpay-signature');
    if (!signature) return c.json({ error: 'Missing signature' }, 400);

    if (!verifyWebhookSignature(body, signature)) {
      return c.json({ error: 'Invalid signature' }, 400);
    }

    const event = JSON.parse(body) as RazorpayWebhookEvent;
    await handleWebhookEvent(event);
    return c.json({ received: true });
  } catch (err) {
    console.error('[POST /api/webhooks/razorpay]', err);
    return c.json({ error: 'Webhook processing failed' }, 500);
  }
});
