'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchVendorPackages } from './packages.api';

export const packageKeys = {
  all: ['vendor', 'packages'] as const,
};

export function useVendorPackages() {
  return useQuery({
    queryKey: packageKeys.all,
    queryFn: fetchVendorPackages,
    staleTime: 5 * 60 * 1000,
  });
}
