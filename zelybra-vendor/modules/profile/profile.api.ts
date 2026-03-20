const BASE = '/api/vendor';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function fetchVendorProfile() {
  return apiFetch(`${BASE}/profile`);
}

export function updateVendorProfile(data: unknown) {
  return apiFetch(`${BASE}/profile`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}
