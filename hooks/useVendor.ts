'use client';

import { useQuery } from '@tanstack/react-query';

export interface VendorService {
  id: string;
  vendor_id: string;
  service_name: string;
  description: string | null;
  base_price: number;
  price_per_guest: number | null;
  guest_slabs: unknown;
  inclusions: string[];
  exclusions: string[];
  is_active: boolean;
  image_url: string | null;
  category: string;
  city: string;
}

export interface VendorReview {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  is_verified: boolean;
  created_at: string;
  users: { full_name: string; avatar_url: string | null } | null;
}

export interface VendorDetail {
  id: string;
  user_id: string;
  business_name: string;
  slug: string;
  category: string[];
  cities: string[];
  description: string | null;
  trust_tier: 'new' | 'verified' | 'curated';
  is_featured: boolean;
  cover_image: string | null;
  gallery_images: string[];
  min_price: number;
  max_price: number | null;
  contact_phone: string | null;
  contact_email: string | null;
  whatsapp_number: string | null;
  social_links: Record<string, string>;
  metadata: Record<string, unknown>;
  vendor_services: VendorService[];
  reviews: VendorReview[];
  avg_rating: number | null;
  review_count: number;
}

async function fetchVendor(slug: string): Promise<{ vendor: VendorDetail }> {
  const res = await fetch(`/api/vendors/${encodeURIComponent(slug)}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Not found' }));
    throw new Error(err.error ?? 'Failed to fetch vendor');
  }
  return res.json();
}

export function useVendor(slug: string | null) {
  return useQuery({
    queryKey: ['vendor', slug],
    queryFn: () => fetchVendor(slug!),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  });
}
