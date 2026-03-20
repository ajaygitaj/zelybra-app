'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchVendorServices, deleteService } from './listings.api';

export const listingKeys = {
  all: ['vendor', 'services'] as const,
  detail: (id: string) => ['vendor', 'services', id] as const,
};

export function useVendorServices() {
  return useQuery({
    queryKey: listingKeys.all,
    queryFn: fetchVendorServices,
    staleTime: 5 * 60 * 1000,
    select: (data) => (Array.isArray(data) ? data : []),
  });
}

export function useDeleteService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteService(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: listingKeys.all });
      const previous = qc.getQueryData(listingKeys.all);
      qc.setQueryData(listingKeys.all, (old: unknown[]) =>
        (old ?? []).filter((l: unknown) => (l as Record<string, unknown>).id !== id),
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(listingKeys.all, ctx.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: listingKeys.all }),
  });
}
