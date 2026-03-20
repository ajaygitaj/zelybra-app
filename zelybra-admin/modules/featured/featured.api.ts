const BASE = '/api/admin';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export function fetchAdminFeatured() {
  return apiFetch(`${BASE}/featured`).then((d) => d.vendors ?? []);
}

export function updateFeaturedOrder(updates: Array<{ id: string; featuredRank: number; isFeatured: boolean }>) {
  return apiFetch(`${BASE}/featured`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ updates }),
  });
}
