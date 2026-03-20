const BASE = '/api/admin';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export function fetchAdminUsers(params: { role?: string; search?: string; page?: number }) {
  const qp = new URLSearchParams({ page: String(params.page ?? 1), limit: '20' });
  if (params.role) qp.set('role', params.role);
  if (params.search) qp.set('search', params.search);
  return apiFetch(`${BASE}/users?${qp}`);
}

export function updateUserRole(userId: string, role: string) {
  return apiFetch(`${BASE}/users`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, role }),
  });
}
