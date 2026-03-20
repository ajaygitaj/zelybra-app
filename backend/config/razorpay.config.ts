/**
 * Razorpay client configuration
 * Extracted from payment route handlers.
 */
import { env } from './env';

export async function getRazorpayClient() {
  const Razorpay = (await import('razorpay')).default;
  return new Razorpay({
    key_id: env.razorpayKeyId,
    key_secret: env.razorpayKeySecret,
  });
}
