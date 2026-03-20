'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminPackages, savePackage, deletePackage } from './packages.api';

export const adminPackageKeys = {
  all: ['admin', 'packages'] as const,
};

export function useAdminPackages() {
  return useQuery({
    queryKey: adminPackageKeys.all,
    queryFn: fetchAdminPackages,
    staleTime: 5 * 60 * 1000,
    select: (data: unknown[]) => (Array.isArray(data) ? data : []),
  });
}

export function useSavePackage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, form }: { id?: string; form: unknown }) => savePackage(id, form),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminPackageKeys.all }),
  });
}

export function useDeactivatePackage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePackage(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: adminPackageKeys.all });
      const previous = qc.getQueryData(adminPackageKeys.all);
      qc.setQueryData(adminPackageKeys.all, (old: unknown[]) =>
        (old ?? []).filter((p: unknown) => (p as Record<string, unknown>).id !== id),
      );
      return { previous };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.previous) qc.setQueryData(adminPackageKeys.all, ctx.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: adminPackageKeys.all }),
  });
}
