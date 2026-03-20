const BASE = '/api/admin';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export function fetchAdminPackages() {
  return apiFetch(`${BASE}/packages`).then((d) => d.packages ?? []);
}

export function savePackage(id: string | undefined, form: unknown) {
  return apiFetch(id ? `${BASE}/packages/${id}` : `${BASE}/packages`, {
    method: id ? 'PATCH' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(form),
  });
}

export function deletePackage(id: string) {
  return apiFetch(`${BASE}/packages/${id}`, { method: 'DELETE' });
}
