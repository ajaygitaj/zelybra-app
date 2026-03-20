import type { AdminBooking, AdminBookingDetail } from './bookings.types';

const BASE = '/api/admin';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export function fetchAdminBookings(params: { status?: string; search?: string; page?: number }): Promise<{ bookings: AdminBooking[]; pagination: { page: number; limit: number; total: number; totalPages: number } }> {
  const qp = new URLSearchParams({ page: String(params.page ?? 1), limit: '20' });
  if (params.status) qp.set('status', params.status);
  if (params.search) qp.set('search', params.search);
  return apiFetch(`${BASE}/bookings?${qp}`);
}

export function fetchAdminBookingDetail(id: string): Promise<AdminBookingDetail> {
  return apiFetch(`${BASE}/bookings/${id}`);
}

export function updateAdminBooking(id: string, body: { status?: string; adminNotes?: string }) {
  return apiFetch(`${BASE}/bookings/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
