const BASE = '/api/admin';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export function fetchAdminProfile() {
  return apiFetch(`${BASE}/profile`);
}

export function updateAdminProfile(data: unknown) {
  return apiFetch(`${BASE}/profile`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}
