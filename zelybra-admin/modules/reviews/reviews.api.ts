const BASE = '/api/admin';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export function fetchAdminReviews(params?: { vendorId?: string; page?: number }) {
  const qp = new URLSearchParams({ page: String(params?.page ?? 1), limit: '20' });
  if (params?.vendorId) qp.set('vendorId', params.vendorId);
  return apiFetch(`${BASE}/reviews?${qp}`);
}
