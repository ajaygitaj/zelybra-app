'use client';

import { useQuery } from '@tanstack/react-query';
import type { VendorFilters } from '@/lib/validations';

export interface VendorSummary {
  id: string;
  business_name: string;
  slug: string;
  category: string[];
  cities: string[];
  description: string | null;
  trust_tier: 'new' | 'verified' | 'curated';
  is_featured: boolean;
  featured_rank: number | null;
  cover_image: string | null;
  gallery_images: string[];
  min_price: number;
  max_price: number | null;
  contact_phone: string | null;
  whatsapp_number: string | null;
  avg_rating: number | null;
  review_count: number;
  metadata: Record<string, unknown>;
}

export interface VendorsResponse {
  vendors: VendorSummary[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

async function fetchVendors(filters: Partial<VendorFilters>): Promise<VendorsResponse> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });

  const res = await fetch(`/api/vendors?${params.toString()}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error ?? 'Failed to fetch vendors');
  }
  return res.json();
}

export function useVendors(filters: Partial<VendorFilters> = {}) {
  return useQuery({
    queryKey: ['vendors', filters],
    queryFn: () => fetchVendors(filters),
    staleTime: 60 * 1000,
  });
}
