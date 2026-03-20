import { Hono } from 'hono';
import { searchVendors } from '@/backend/modules/search/search.service';

export const searchRoutes = new Hono();

// GET /api/search/vendors
searchRoutes.get('/vendors', async (c) => {
  const q = c.req.query('q') ?? '';
  const city = c.req.query('city') ?? '';
  const category = c.req.query('category') ?? '';
  const trustTier = c.req.query('trust_tier') ?? '';
  const minPrice = c.req.query('min_price') ? Number(c.req.query('min_price')) : undefined;
  const maxPrice = c.req.query('max_price') ? Number(c.req.query('max_price')) : undefined;
  const sortBy = c.req.query('sort_by') ?? 'relevance';
  const page = Math.max(1, Number(c.req.query('page') ?? '1'));
  const limit = Math.min(50, Math.max(1, Number(c.req.query('limit') ?? '20')));

  try {
    const result = await searchVendors({ q, city, category, trustTier, minPrice, maxPrice, sortBy, page, limit });
    return c.json(result);
  } catch (err) {
    console.error('[GET /api/search/vendors]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
