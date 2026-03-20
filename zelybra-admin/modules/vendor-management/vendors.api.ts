const BASE = '/api/admin';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export function fetchAdminVendors(params: { status?: string; search?: string; page?: number }) {
  const qp = new URLSearchParams({ page: String(params.page ?? 1), limit: '20' });
  if (params.status) qp.set('status', params.status);
  if (params.search) qp.set('search', params.search);
  return apiFetch(`${BASE}/vendors?${qp}`);
}

export function updateVendorStatus(id: string, body: { verificationStatus: string; rejectionReason?: string }) {
  return apiFetch(`${BASE}/vendors/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
