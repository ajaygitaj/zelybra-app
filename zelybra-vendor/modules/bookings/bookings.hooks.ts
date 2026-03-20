'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchVendorBookings, updateBookingStatus } from './bookings.api';

export const bookingKeys = {
  all: ['vendor', 'bookings'] as const,
};

export function useVendorBookings() {
  return useQuery({
    queryKey: bookingKeys.all,
    queryFn: fetchVendorBookings,
    staleTime: 60 * 1000,
    select: (data) => (Array.isArray(data) ? data : []),
  });
}

export function useUpdateBookingStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateBookingStatus(id, status),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: bookingKeys.all });
      const previous = qc.getQueryData(bookingKeys.all);
      qc.setQueryData(bookingKeys.all, (old: unknown[]) =>
        (old ?? []).map((b: unknown) => {
          const rec = b as Record<string, unknown>;
          return rec.id === id ? { ...rec, status } : rec;
        }),
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(bookingKeys.all, ctx.previous);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: bookingKeys.all });
      qc.invalidateQueries({ queryKey: ['vendor', 'stats'] });
    },
  });
}
