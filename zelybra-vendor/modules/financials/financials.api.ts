const BASE = '/api/vendor';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function fetchVendorFinancials() {
  return apiFetch(`${BASE}/financials`);
}
