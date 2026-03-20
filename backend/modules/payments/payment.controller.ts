/**
 * Payment Controller — payment routes.
 *
 * Routes handled:
 *   POST /api/payments/create-order
 *   POST /api/payments/verify
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
import { auth } from '@/backend/config/auth.config';
import { createOrderSchema, verifyPaymentSchema } from '@/backend/validators/payment.validator';
import { createOrder, verifyPayment } from './payment.service';

async function getSession(req: NextRequest) {
  return auth.api.getSession({ headers: req.headers });
}

export const PaymentController = {
  async createOrder(req: NextRequest) {
    try {
      const session = await getSession(req);
      if (!session) return ApiResponse.error('Unauthorized', 401);

      const body = await req.json();
      const parsed = createOrderSchema.safeParse(body);
      if (!parsed.success) {
        return ApiResponse.validationError('Invalid input', parsed.error.flatten());
      }

      const result = await createOrder(parsed.data.booking_id, session.user.id);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[POST /api/payments/create-order]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },

  async verifyPayment(req: NextRequest) {
    try {
      const session = await getSession(req);
      if (!session) return ApiResponse.error('Unauthorized', 401);

      const body = await req.json();
      const parsed = verifyPaymentSchema.safeParse(body);
      if (!parsed.success) {
        return ApiResponse.validationError('Invalid input', parsed.error.flatten());
      }

      const { razorpay_payment_id, razorpay_order_id, razorpay_signature, booking_id } = parsed.data;
      const result = await verifyPayment(razorpay_order_id, razorpay_payment_id, razorpay_signature, booking_id);

      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[POST /api/payments/verify]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },
};
