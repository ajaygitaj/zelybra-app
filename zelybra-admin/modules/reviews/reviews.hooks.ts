'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchAdminReviews } from './reviews.api';

export const adminReviewKeys = {
  list: (p?: Record<string, string>) => ['admin', 'reviews', p ?? {}] as const,
};

export function useAdminReviews(params?: { vendorId?: string; page?: number }) {
  return useQuery({
    queryKey: adminReviewKeys.list({ v: params?.vendorId ?? '', p: String(params?.page ?? 1) }),
    queryFn: () => fetchAdminReviews(params),
    staleTime: 2 * 60 * 1000,
  });
}
