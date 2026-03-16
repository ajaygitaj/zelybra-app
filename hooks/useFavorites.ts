'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export interface FavoriteVendor {
  vendor_id: string;
  created_at: string;
  vendor_profiles: {
    id: string;
    business_name: string;
    slug: string;
    category: string[];
    cities: string[];
    cover_image: string | null;
    min_price: number;
    trust_tier: string;
  } | null;
}

async function fetchFavorites(): Promise<{ favorites: FavoriteVendor[] }> {
  const res = await fetch('/api/user/favorites');
  if (res.status === 401) return { favorites: [] };
  if (!res.ok) throw new Error('Failed to fetch favorites');
  return res.json();
}

export function useFavorites() {
  return useQuery({
    queryKey: ['favorites'],
    queryFn: fetchFavorites,
    staleTime: 2 * 60 * 1000,
  });
}

export function useAddFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vendor_id: string) =>
      fetch('/api/user/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vendor_id }),
      }).then((r) => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });
}

export function useRemoveFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vendor_id: string) =>
      fetch(`/api/user/favorites/${vendor_id}`, { method: 'DELETE' }).then((r) => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });
}
