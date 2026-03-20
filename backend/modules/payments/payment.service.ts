/**
 * Payment Service — Razorpay integration and signature verification.
 */
import { createHmac } from 'crypto';
import { getRazorpayClient } from '@/backend/config/razorpay.config';
import { env } from '@/backend/config/env';
import {
  findPendingTokenPayment, findBookingForPayment, createPaymentRecord,
  findPaymentByOrderId, markPaymentCompleted, updateBookingToTokenPaid, blockVendorDatesOnPayment,
} from './payment.repository';

export async function createOrder(bookingId: string, userId: string) {
  const booking = await findBookingForPayment(bookingId, userId);
  if (!booking) return { error: 'Booking not found', statusCode: 404 };

  if (!['pending_payment', 'draft'].includes(booking.status)) {
    return { error: 'Booking is not in a payable state', statusCode: 409 };
  }

  // Return existing pending order if available
  const existing = await findPendingTokenPayment(bookingId);
  if (existing?.gatewayOrderId) {
    return {
      order_id: existing.gatewayOrderId,
      amount: booking.tokenAmount,
      currency: 'INR',
      payment_id: existing.id,
      key_id: env.razorpayPublicKeyId,
    };
  }

  const razorpay = await getRazorpayClient();
  const order = await razorpay.orders.create({
    amount: booking.tokenAmount * 100,
    currency: 'INR',
    receipt: `booking_${bookingId.slice(0, 8)}`,
    notes: { booking_id: bookingId, user_id: userId, type: 'token' },
  });

  const payment = await createPaymentRecord({
    bookingId,
    amount: booking.tokenAmount,
    type: 'token',
    status: 'pending',
    gateway: 'razorpay',
    gatewayOrderId: order.id,
  });

  return {
    order_id: order.id,
    amount: booking.tokenAmount,
    currency: 'INR',
    payment_id: payment.id,
    key_id: env.razorpayPublicKeyId,
  };
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string): boolean {
  const expected = createHmac('sha256', env.razorpayKeySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return expected === signature;
}

export async function verifyPayment(
  orderId: string,
  paymentId: string,
  signature: string,
  bookingId: string,
) {
  if (!verifyRazorpaySignature(orderId, paymentId, signature)) {
    return { error: 'Payment signature verification failed', statusCode: 400 };
  }

  const payment = await findPaymentByOrderId(orderId, bookingId);
  if (!payment) return { error: 'Payment record not found', statusCode: 404 };

  if (payment.status === 'completed') {
    return { message: 'Payment already verified', booking_id: bookingId };
  }

  await markPaymentCompleted(payment.id, paymentId, signature);
  await updateBookingToTokenPaid(bookingId);
  await blockVendorDatesOnPayment(bookingId);

  return { message: 'Payment verified successfully', booking_id: bookingId, payment_id: paymentId };
}
