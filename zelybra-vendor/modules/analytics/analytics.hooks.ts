'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchVendorAnalytics } from './analytics.api';

export const analyticsKeys = {
  all: ['vendor', 'stats'] as const,
};

export function useVendorAnalytics() {
  return useQuery({
    queryKey: analyticsKeys.all,
    queryFn: fetchVendorAnalytics,
    staleTime: 2 * 60 * 1000,
  });
}
