'use client';

import { useQuery } from '@tanstack/react-query';
import type { PackageFilters } from '@/lib/validations';

export interface PackageService {
  category: string;
  description: string;
  is_required: boolean;
}

export interface DbPackage {
  id: string;
  name: string;
  slug: string;
  celebration_type: string;
  tier: 'essential' | 'premium' | 'grand';
  guest_range_min: number;
  guest_range_max: number;
  base_price: number;
  description: string | null;
  short_description: string | null;
  cover_image: string | null;
  services: PackageService[];
  is_active: boolean;
  sort_order: number;
}

async function fetchPackages(filters: Partial<PackageFilters>): Promise<{ packages: DbPackage[] }> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });

  const res = await fetch(`/api/packages?${params.toString()}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error ?? 'Failed to fetch packages');
  }
  return res.json();
}

export function usePackages(filters: Partial<PackageFilters> = {}) {
  return useQuery({
    queryKey: ['packages', filters],
    queryFn: () => fetchPackages(filters),
    staleTime: 10 * 60 * 1000,
  });
}

async function fetchPackage(slug: string): Promise<{ package: DbPackage }> {
  const res = await fetch(`/api/packages/${encodeURIComponent(slug)}`);
  if (!res.ok) throw new Error('Package not found');
  return res.json();
}

export function usePackage(slug: string | null) {
  return useQuery({
    queryKey: ['package', slug],
    queryFn: () => fetchPackage(slug!),
    enabled: !!slug,
    staleTime: 10 * 60 * 1000,
  });
}
