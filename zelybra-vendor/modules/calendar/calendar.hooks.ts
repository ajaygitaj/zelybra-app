'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchVendorAvailability, setAvailability } from './calendar.api';

export const calendarKeys = {
  availability: ['vendor', 'availability'] as const,
};

export function useVendorAvailability() {
  return useQuery({
    queryKey: calendarKeys.availability,
    queryFn: fetchVendorAvailability,
    staleTime: 5 * 60 * 1000,
    retry: false,
    select: (data: Array<{ date: string; status: 'available' | 'booked' | 'blocked' }>) => {
      const map: Record<string, 'available' | 'booked' | 'blocked'> = {};
      (Array.isArray(data) ? data : []).forEach((d) => {
        map[d.date] = d.status;
      });
      return map;
    },
  });
}

export function useUpdateAvailability() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ date, status }: { date: string; status: string }) =>
      setAvailability(date, status),
    onMutate: async ({ date, status }) => {
      await qc.cancelQueries({ queryKey: calendarKeys.availability });
      const previous = qc.getQueryData(calendarKeys.availability);
      qc.setQueryData(
        calendarKeys.availability,
        (old: Record<string, string> | undefined) => ({ ...(old ?? {}), [date]: status }),
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(calendarKeys.availability, ctx.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: calendarKeys.availability }),
  });
}
