import { z } from 'zod';

export const createOrderSchema = z.object({
  booking_id: z.string().uuid(),
});

export const verifyPaymentSchema = z.object({
  razorpay_payment_id: z.string(),
  razorpay_order_id: z.string(),
  razorpay_signature: z.string(),
  booking_id: z.string().uuid(),
});

export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;
