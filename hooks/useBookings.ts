'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateBookingInput } from '@/lib/validations';

export interface DbBooking {
  id: string;
  user_id: string;
  package_id: string | null;
  event_type: string;
  event_date: string;
  city: string;
  guest_count: number;
  status: string;
  total_amount: number;
  token_amount: number;
  token_percentage: number;
  special_requests: string | null;
  created_at: string;
  updated_at: string;
  booking_vendors?: Array<{
    id: string;
    service_category: string;
    price: number;
    status: string;
    vendor_profiles?: {
      id: string;
      business_name: string;
      slug: string;
      cover_image: string | null;
      category: string[];
    } | null;
  }>;
  packages?: { id: string; name: string; slug: string; tier: string; cover_image: string | null } | null;
}

// ─── List bookings ───────────────────────────────────────────────────────────

async function fetchBookings(): Promise<{ bookings: DbBooking[] }> {
  const res = await fetch('/api/bookings');
  if (res.status === 401) return { bookings: [] };
  if (!res.ok) throw new Error('Failed to fetch bookings');
  return res.json();
}

export function useBookings() {
  return useQuery({
    queryKey: ['bookings'],
    queryFn: fetchBookings,
    staleTime: 30 * 1000,
  });
}

// ─── Single booking ──────────────────────────────────────────────────────────

async function fetchBooking(id: string): Promise<{ booking: DbBooking }> {
  const res = await fetch(`/api/bookings/${id}`);
  if (!res.ok) throw new Error('Booking not found');
  return res.json();
}

export function useBooking(id: string | null) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: () => fetchBooking(id!),
    enabled: !!id,
  });
}

// ─── Create booking ──────────────────────────────────────────────────────────

async function createBooking(data: CreateBookingInput): Promise<{ booking: DbBooking }> {
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error ?? 'Failed to create booking');
  }
  return res.json();
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}
