import { MeiliSearch } from 'meilisearch';

// Requires env vars:
//   MEILISEARCH_HOST  (e.g. http://localhost:7700 or https://xxx.meilisearch.io)
//   MEILISEARCH_API_KEY
const host = process.env.MEILISEARCH_HOST ?? '';
const apiKey = process.env.MEILISEARCH_API_KEY ?? '';

export const VENDORS_INDEX = 'vendors';

// Returns null if not configured so callers can gracefully fallback to DB
export function getMeiliClient(): MeiliSearch | null {
  if (!host || !apiKey) return null;
  return new MeiliSearch({ host, apiKey });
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

/**
 * Configure Meilisearch index settings.
 * Call this once after creating the index (e.g. from the sync endpoint).
 */
export async function configureVendorsIndex(client: MeiliSearch) {
  const index = client.index(VENDORS_INDEX);
  await index.updateSettings({
    searchableAttributes: [
      'businessName',
      'description',
      'category',
      'cities',
    ],
    filterableAttributes: [
      'category',
      'cities',
      'trustTier',
      'isFeatured',
      'minPrice',
      'maxPrice',
      'avgRating',
    ],
    sortableAttributes: ['minPrice', 'avgRating', 'isFeatured'],
    typoTolerance: {
      enabled: true,
      minWordSizeForTypos: { oneTypo: 4, twoTypos: 8 },
    },
    rankingRules: [
      'words',
      'typo',
      'proximity',
      'attribute',
      'sort',
      'exactness',
      'isFeatured:desc',
    ],
  });
}
