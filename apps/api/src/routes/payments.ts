import { Hono } from 'hono';
import { auth } from '@/backend/config/auth.config';
import { createOrderSchema, verifyPaymentSchema } from '@/backend/validators/payment.validator';
import { createOrder, verifyPayment } from '@/backend/modules/payments/payment.service';

export const paymentRoutes = new Hono();

// POST /api/payments/create-order
paymentRoutes.post('/create-order', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: 'Unauthorized' }, 401);

    const body = await c.req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid input', details: parsed.error.flatten() }, 400);

    const result = await createOrder(parsed.data.booking_id, session.user.id);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json(result);
  } catch (err) {
    console.error('[POST /api/payments/create-order]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// POST /api/payments/verify
paymentRoutes.post('/verify', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: 'Unauthorized' }, 401);

    const body = await c.req.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid input', details: parsed.error.flatten() }, 400);

    const { razorpay_payment_id, razorpay_order_id, razorpay_signature, booking_id } = parsed.data;
    const result = await verifyPayment(razorpay_order_id, razorpay_payment_id, razorpay_signature, booking_id);

    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 404 | 500);
    return c.json(result);
  } catch (err) {
    console.error('[POST /api/payments/verify]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
