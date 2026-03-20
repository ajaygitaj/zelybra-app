const BASE = '/api/vendor/conversations';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function fetchMessageThreads() {
  return apiFetch(BASE);
}

export function fetchMessageThread(conversationId: string) {
  return apiFetch(`${BASE}/${conversationId}`);
}

export function sendVendorMessage(conversationId: string, content: string) {
  return apiFetch(`${BASE}/${conversationId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
}
