'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminFeatured, updateFeaturedOrder } from './featured.api';

export const adminFeaturedKeys = {
  all: ['admin', 'featured'] as const,
};

export function useAdminFeatured() {
  return useQuery({
    queryKey: adminFeaturedKeys.all,
    queryFn: fetchAdminFeatured,
    staleTime: 5 * 60 * 1000,
    select: (data: unknown[]) => (Array.isArray(data) ? data : []),
  });
}

export function useUpdateFeaturedOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (updates: Array<{ id: string; featuredRank: number; isFeatured: boolean }>) =>
      updateFeaturedOrder(updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminFeaturedKeys.all }),
  });
}
