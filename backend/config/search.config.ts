/**
 * Meilisearch configuration
 * Migrated from lib/meilisearch.ts
 */
import { MeiliSearch } from 'meilisearch';
import { env } from './env';

export const VENDORS_INDEX = 'vendors';

export function getMeiliClient(): MeiliSearch | null {
  if (!env.meilisearchHost || !env.meilisearchApiKey) return null;
  return new MeiliSearch({ host: env.meilisearchHost, apiKey: env.meilisearchApiKey });
}

export type VendorDocument = {
  id: string;
  businessName: string;
  slug: string;
  category: string[];
  cities: string[];
  description: string | null;
  trustTier: string;
  minPrice: number;
  maxPrice: number | null;
  isFeatured: boolean;
  coverImage: string | null;
  avgRating: number | null;
  reviewCount: number;
};

export async function configureVendorsIndex(client: MeiliSearch) {
  const index = client.index(VENDORS_INDEX);
  await index.updateSettings({
    searchableAttributes: ['businessName', 'description', 'category', 'cities'],
    filterableAttributes: ['category', 'cities', 'trustTier', 'isFeatured', 'minPrice', 'maxPrice', 'avgRating'],
    sortableAttributes: ['minPrice', 'avgRating', 'isFeatured'],
    typoTolerance: {
      enabled: true,
      minWordSizeForTypos: { oneTypo: 4, twoTypos: 8 },
    },
    rankingRules: [
      'words', 'typo', 'proximity', 'attribute', 'sort', 'exactness', 'isFeatured:desc',
    ],
  });
}
