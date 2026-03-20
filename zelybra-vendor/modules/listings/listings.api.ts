const BASE = '/api/vendor';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function fetchVendorServices() {
  return apiFetch(`${BASE}/services`);
}

export function deleteService(id: string) {
  return fetch(`${BASE}/services/${id}`, { method: 'DELETE', credentials: 'include' });
}

export function createService(data: unknown) {
  return apiFetch(`${BASE}/services`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export function updateService(id: string, data: unknown) {
  return apiFetch(`${BASE}/services/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export function fetchService(id: string) {
  return apiFetch(`${BASE}/services/${id}`);
}
