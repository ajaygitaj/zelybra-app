'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchVendorFinancials } from './financials.api';

export const financialKeys = {
  all: ['vendor', 'financials'] as const,
};

export function useVendorFinancials() {
  return useQuery({
    queryKey: financialKeys.all,
    queryFn: fetchVendorFinancials,
    staleTime: 5 * 60 * 1000,
  });
}
