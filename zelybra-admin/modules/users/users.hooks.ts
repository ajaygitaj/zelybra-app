'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminUsers, updateUserRole } from './users.api';

export const adminUserKeys = {
  list: (p: Record<string, string>) => ['admin', 'users', p] as const,
};

export function useAdminUsers(params: { role?: string; search?: string; page?: number }) {
  const key = adminUserKeys.list({
    r: params.role ?? '',
    q: params.search ?? '',
    p: String(params.page ?? 1),
  });
  return useQuery({
    queryKey: key,
    queryFn: () => fetchAdminUsers(params),
    staleTime: 2 * 60 * 1000,
    placeholderData: (prev: unknown) => prev,
  });
}

export function useUpdateUserRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      updateUserRole(userId, role),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'users'] }),
  });
}
