'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminProfile, updateAdminProfile } from './settings.api';

export const adminSettingsKeys = {
  profile: ['admin', 'profile'] as const,
};

export function useAdminProfile() {
  return useQuery({
    queryKey: adminSettingsKeys.profile,
    queryFn: fetchAdminProfile,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateAdminProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: unknown) => updateAdminProfile(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminSettingsKeys.profile }),
  });
}
