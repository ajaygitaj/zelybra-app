const BASE = '/api/user/conversations';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (res.status === 401) return []; // Not authenticated – return empty instead of throwing
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function startConversation(vendorProfileId: string) {
  return apiFetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vendorProfileId }),
  });
}

export function fetchUserConversations() {
  return apiFetch(BASE);
}

export function fetchUserConversation(conversationId: string) {
  return apiFetch(`${BASE}/${conversationId}`);
}

export function sendUserMessage(conversationId: string, content: string) {
  return apiFetch(`${BASE}/${conversationId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
}
