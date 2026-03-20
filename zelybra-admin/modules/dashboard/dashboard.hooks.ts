'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchAdminAnalytics } from './dashboard.api';

export const adminDashboardKeys = {
  analytics: ['admin', 'analytics'] as const,
};

export function useAdminAnalytics() {
  return useQuery({
    queryKey: adminDashboardKeys.analytics,
    queryFn: fetchAdminAnalytics,
    staleTime: 2 * 60 * 1000,
  });
}
