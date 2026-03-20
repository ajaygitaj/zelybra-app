'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchVendorStats } from './dashboard.api';

export const dashboardKeys = {
  stats: ['vendor', 'stats'] as const,
};

export function useVendorStats() {
  return useQuery({
    queryKey: dashboardKeys.stats,
    queryFn: fetchVendorStats,
    staleTime: 2 * 60 * 1000,
  });
}
