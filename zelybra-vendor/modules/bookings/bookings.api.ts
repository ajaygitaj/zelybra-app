const BASE = '/api/vendor';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function fetchVendorBookings() {
  return apiFetch(`${BASE}/bookings`);
}

export function updateBookingStatus(id: string, status: string) {
  return apiFetch(`${BASE}/bookings/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
}
