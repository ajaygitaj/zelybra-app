'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchVendorProfile, updateVendorProfile } from './profile.api';

export const profileKeys = {
  profile: ['vendor', 'profile'] as const,
};

export function useVendorProfile() {
  return useQuery({
    queryKey: profileKeys.profile,
    queryFn: fetchVendorProfile,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateVendorProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: unknown) => updateVendorProfile(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: profileKeys.profile }),
  });
}
