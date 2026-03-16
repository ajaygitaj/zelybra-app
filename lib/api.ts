/**
 * Typed API client for Zelybra backend
 * Used for server-side data fetching in Server Components / Route Handlers
 */

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

async function apiFetch<T>(
  path: string,
  options?: RequestInit,
  searchParams?: Record<string, string | number | boolean | undefined>,
): Promise<T> {
  const url = new URL(path, BASE_URL);

  if (searchParams) {
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const res = await fetch(url.toString(), {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error ?? `API error ${res.status}`);
  }

  return res.json();
}

// ─── Vendors ──────────────────────────────────────────────────────────────────

export interface VendorListParams {
  city?: string;
  category?: string;
  celebration_type?: string;
  min_price?: number;
  max_price?: number;
  trust_tier?: 'new' | 'verified' | 'curated';
  is_featured?: boolean;
  search?: string;
  sort_by?: 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'bookings';
  page?: number;
  limit?: number;
}

export const api = {
  vendors: {
    list: (params?: VendorListParams) =>
      apiFetch('/api/vendors', undefined, params as Record<string, string | number | boolean | undefined>),

    get: (slug: string) =>
      apiFetch(`/api/vendors/${encodeURIComponent(slug)}`),

    availability: (slug: string, month: number, year: number) =>
      apiFetch(`/api/vendors/${encodeURIComponent(slug)}/availability`, undefined, { month, year }),

    reviews: (slug: string, page = 1, limit = 10) =>
      apiFetch(`/api/vendors/${encodeURIComponent(slug)}/reviews`, undefined, { page, limit }),
  },

  packages: {
    list: (params?: { celebration_type?: string; guest_count?: number; tier?: string }) =>
      apiFetch('/api/packages', undefined, params as Record<string, string | number | boolean | undefined>),

    get: (slug: string) =>
      apiFetch(`/api/packages/${encodeURIComponent(slug)}`),
  },

  bookings: {
    list: (headers?: HeadersInit) =>
      apiFetch('/api/bookings', { headers }),

    get: (id: string, headers?: HeadersInit) =>
      apiFetch(`/api/bookings/${id}`, { headers }),

    create: (data: unknown, headers?: HeadersInit) =>
      apiFetch('/api/bookings', { method: 'POST', body: JSON.stringify(data), headers }),

    update: (id: string, data: unknown, headers?: HeadersInit) =>
      apiFetch(`/api/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(data), headers }),
  },

  payments: {
    createOrder: (booking_id: string, headers?: HeadersInit) =>
      apiFetch('/api/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({ booking_id }),
        headers,
      }),

    verify: (data: unknown, headers?: HeadersInit) =>
      apiFetch('/api/payments/verify', {
        method: 'POST',
        body: JSON.stringify(data),
        headers,
      }),
  },

  user: {
    getProfile: (headers?: HeadersInit) =>
      apiFetch('/api/user/profile', { headers }),

    updateProfile: (data: unknown, headers?: HeadersInit) =>
      apiFetch('/api/user/profile', {
        method: 'PATCH',
        body: JSON.stringify(data),
        headers,
      }),

    getFavorites: (headers?: HeadersInit) =>
      apiFetch('/api/user/favorites', { headers }),

    addFavorite: (vendor_id: string, headers?: HeadersInit) =>
      apiFetch('/api/user/favorites', {
        method: 'POST',
        body: JSON.stringify({ vendor_id }),
        headers,
      }),

    removeFavorite: (vendor_id: string, headers?: HeadersInit) =>
      apiFetch(`/api/user/favorites/${vendor_id}`, { method: 'DELETE', headers }),
  },
};
