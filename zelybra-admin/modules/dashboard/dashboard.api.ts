import type { AdminAnalytics } from './dashboard.types';

const BASE = '/api/admin';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export function fetchAdminAnalytics(): Promise<AdminAnalytics> {
  return apiFetch(`${BASE}/analytics`);
}
