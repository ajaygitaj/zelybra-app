/**
 * Search Controller
 *
 * Routes handled:
 *   GET /api/search/vendors
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
import { searchVendors } from './search.service';

export const SearchController = {
  async searchVendors(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q') ?? '';
    const city = searchParams.get('city') ?? '';
    const category = searchParams.get('category') ?? '';
    const trustTier = searchParams.get('trust_tier') ?? '';
    const minPrice = searchParams.get('min_price') ? Number(searchParams.get('min_price')) : undefined;
    const maxPrice = searchParams.get('max_price') ? Number(searchParams.get('max_price')) : undefined;
    const sortBy = searchParams.get('sort_by') ?? 'relevance';
    const page = Math.max(1, Number(searchParams.get('page') ?? '1'));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') ?? '20')));

    try {
      const result = await searchVendors({ q, city, category, trustTier, minPrice, maxPrice, sortBy, page, limit });
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[GET /api/search/vendors]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },
};
