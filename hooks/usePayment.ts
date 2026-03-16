'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

export interface CreateOrderResponse {
  order_id: string;
  amount: number;
  currency: string;
  payment_id: string;
  key_id: string;
}

export interface VerifyPaymentInput {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
  booking_id: string;
}

async function createPaymentOrder(booking_id: string): Promise<CreateOrderResponse> {
  const res = await fetch('/api/payments/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ booking_id }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error ?? 'Failed to create payment order');
  }
  return res.json();
}

async function verifyPayment(data: VerifyPaymentInput): Promise<{ message: string; booking_id: string }> {
  const res = await fetch('/api/payments/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error ?? 'Payment verification failed');
  }
  return res.json();
}

export function useCreatePaymentOrder() {
  return useMutation({
    mutationFn: createPaymentOrder,
  });
}

export function useVerifyPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: verifyPayment,
    onSuccess: (_, variables) => {
      // Invalidate booking to reflect new status
      queryClient.invalidateQueries({ queryKey: ['booking', variables.booking_id] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

/**
 * Opens Razorpay checkout modal.
 * Call this after createPaymentOrder() resolves.
 */
export function openRazorpayCheckout(
  order: CreateOrderResponse,
  userInfo: { name: string; phone: string; email?: string },
  onSuccess: (response: VerifyPaymentInput) => void,
  onDismiss?: () => void,
) {
  if (typeof window === 'undefined') return;

  // Load Razorpay SDK if not already loaded
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.onload = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rzp = new (window as any).Razorpay({
      key: order.key_id,
      amount: order.amount * 100, // in paise
      currency: order.currency,
      order_id: order.order_id,
      name: 'Zelybra',
      description: 'Token Advance Payment',
      prefill: {
        name: userInfo.name,
        contact: userInfo.phone,
        email: userInfo.email ?? '',
      },
      theme: { color: '#8b5cf6' },
      handler: (response: {
        razorpay_payment_id: string;
        razorpay_order_id: string;
        razorpay_signature: string;
      }) => {
        onSuccess({
          ...response,
          booking_id: order.payment_id, // We store payment_id temporarily
        });
      },
      modal: {
        ondismiss: onDismiss,
      },
    });
    rzp.open();
  };
  document.body.appendChild(script);
}
