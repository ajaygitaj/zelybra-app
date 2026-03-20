import { Hono } from 'hono';
import { packageFiltersSchema } from '@/backend/validators/package.validator';
import { listPackages, getPackageBySlug } from '@/backend/modules/packages/package.service';

export const packageRoutes = new Hono();

// GET /api/packages
packageRoutes.get('/', async (c) => {
  try {
    const parsed = packageFiltersSchema.safeParse(c.req.query());
    if (!parsed.success) return c.json({ error: 'Invalid filters' }, 400);
    const result = await listPackages(parsed.data);
    return c.json({ packages: result });
  } catch (err) {
    console.error('[GET /api/packages]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET /api/packages/:slug
packageRoutes.get('/:slug', async (c) => {
  try {
    const slug = c.req.param('slug');
    const pkg = await getPackageBySlug(slug);
    if (!pkg) return c.json({ error: 'Package not found' }, 404);
    return c.json({ package: pkg });
  } catch (err) {
    console.error('[GET /api/packages/:slug]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
