'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminVendors, updateVendorStatus } from './vendors.api';

export const vendorMgmtKeys = {
  list: (p: Record<string, string>) => ['admin', 'vendors', p] as const,
};

export function useAdminVendors(params: { status?: string; search?: string; page?: number }) {
  const key = vendorMgmtKeys.list({
    s: params.status ?? '',
    q: params.search ?? '',
    p: String(params.page ?? 1),
  });
  return useQuery({
    queryKey: key,
    queryFn: () => fetchAdminVendors(params),
    staleTime: 60 * 1000,
    placeholderData: (prev: unknown) => prev,
  });
}

export function useAdminVendorAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; verificationStatus: string; rejectionReason?: string }) =>
      updateVendorStatus(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'vendors'] }),
  });
}
