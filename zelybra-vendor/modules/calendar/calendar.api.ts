const BASE = '/api/vendor';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function fetchVendorAvailability() {
  return apiFetch(`${BASE}/availability`);
}

export function setAvailability(date: string, status: string) {
  return fetch(`${BASE}/availability`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ date, status }),
  });
}
