/**
 * Zelybra API client — calls the Cloud Run backend (api.zelybra.com).
 * All data fetching in React components/hooks should go through this client.
 * Never call Neon/Drizzle directly from the frontend.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${path}`;

  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
    },
    credentials: 'include', // send cookies for Better Auth sessions
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    throw new ApiError(res.status, (body as { error?: string }).error ?? `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

// ── Vendors ───────────────────────────────────────────────────────────────────

export const vendorsApi = {
  list: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/vendors${qs ? `?${qs}` : ''}`);
  },

  get: (slug: string) => request(`/api/vendors/${slug}`),

  getAvailability: (slug: string, month: number, year: number) =>
    request(`/api/vendors/${slug}/availability?month=${month}&year=${year}`),

  getReviews: (slug: string, page = 1, limit = 10) =>
    request(`/api/vendors/${slug}/reviews?page=${page}&limit=${limit}`),
};

// ── Search ────────────────────────────────────────────────────────────────────

export const searchApi = {
  vendors: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/search/vendors${qs ? `?${qs}` : ''}`);
  },
};

// ── Packages ──────────────────────────────────────────────────────────────────

export const packagesApi = {
  list: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/packages${qs ? `?${qs}` : ''}`);
  },

  get: (slug: string) => request(`/api/packages/${slug}`),
};

// ── Bookings ──────────────────────────────────────────────────────────────────

export const bookingsApi = {
  list: () => request('/api/bookings'),

  get: (id: string) => request(`/api/bookings/${id}`),

  create: (data: unknown) =>
    request('/api/bookings', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: unknown) =>
    request(`/api/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};

// ── Payments ──────────────────────────────────────────────────────────────────

export const paymentsApi = {
  createOrder: (bookingId: string) =>
    request('/api/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ booking_id: bookingId }),
    }),

  verify: (data: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
    booking_id: string;
  }) =>
    request('/api/payments/verify', { method: 'POST', body: JSON.stringify(data) }),
};

// ── User ──────────────────────────────────────────────────────────────────────

export const userApi = {
  getProfile: () => request('/api/user/profile'),

  updateProfile: (data: unknown) =>
    request('/api/user/profile', { method: 'PATCH', body: JSON.stringify(data) }),

  getFavorites: () => request('/api/user/favorites'),

  addFavorite: (vendorId: string) =>
    request('/api/user/favorites', {
      method: 'POST',
      body: JSON.stringify({ vendor_id: vendorId }),
    }),

  removeFavorite: (vendorId: string) =>
    request(`/api/user/favorites/${vendorId}`, { method: 'DELETE' }),
};

// ── Events ────────────────────────────────────────────────────────────────────

export const eventsApi = {
  list: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/events${qs ? `?${qs}` : ''}`);
  },

  get: (id: string) => request(`/api/events/${id}`),

  book: (data: { eventId: string; ticketTierId: string; quantity: number }) =>
    request('/api/events/book', { method: 'POST', body: JSON.stringify(data) }),
};

// ── Upload ────────────────────────────────────────────────────────────────────

export const uploadApi = {
  getPresignedUrl: (filename: string, contentType: string, size?: number) =>
    request('/api/upload', {
      method: 'POST',
      body: JSON.stringify({ filename, contentType, size }),
    }),
};

// ── Reviews ───────────────────────────────────────────────────────────────────

export const reviewsApi = {
  create: (data: unknown) =>
    request('/api/reviews', { method: 'POST', body: JSON.stringify(data) }),
};

// Re-export the error type for consumer use
export { ApiError };
