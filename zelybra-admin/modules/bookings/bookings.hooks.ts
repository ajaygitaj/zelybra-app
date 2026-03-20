'use client';

import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { fetchAdminBookings, fetchAdminBookingDetail, updateAdminBooking } from './bookings.api';

export const adminBookingKeys = {
  list: (p: Record<string, string>) => ['admin', 'bookings', p] as const,
  detail: (id: string) => ['admin', 'booking', id] as const,
};

export function useAdminBookings(params: { status?: string; search?: string; page?: number }) {
  const key = adminBookingKeys.list({
    s: params.status ?? '',
    q: params.search ?? '',
    p: String(params.page ?? 1),
  });
  return useQuery({
    queryKey: key,
    queryFn: () => fetchAdminBookings(params),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useAdminBookingDetail(id: string | null) {
  return useQuery({
    queryKey: adminBookingKeys.detail(id ?? ''),
    queryFn: () => fetchAdminBookingDetail(id!),
    enabled: !!id,
    staleTime: 30 * 1000,
  });
}

export function useUpdateAdminBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; status?: string; adminNotes?: string }) =>
      updateAdminBooking(id, body),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: ['admin', 'bookings'] });
      qc.invalidateQueries({ queryKey: adminBookingKeys.detail(id) });
    },
  });
}
