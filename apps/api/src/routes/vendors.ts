import { Hono } from 'hono';
import { vendorFiltersSchema, vendorReviewsQuerySchema, availabilityQuerySchema } from '@/backend/validators/vendor.validator';
import { listVendors, getVendorDetail } from '@/backend/modules/vendors/vendor.service';
import { findVendorIdBySlug, findVendorReviews } from '@/backend/modules/vendors/vendor.repository';
import { getPublicAvailability } from '@/backend/modules/calendar/calendar.service';

export const vendorRoutes = new Hono();

// GET /api/vendors
vendorRoutes.get('/', async (c) => {
  try {
    const parsed = vendorFiltersSchema.safeParse(c.req.query());
    if (!parsed.success) return c.json({ error: 'Invalid query parameters' }, 400);
    const result = await listVendors(parsed.data);
    return c.json(result);
  } catch (err) {
    console.error('[GET /api/vendors]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET /api/vendors/:slug
vendorRoutes.get('/:slug', async (c) => {
  try {
    const slug = c.req.param('slug');
    const vendor = await getVendorDetail(slug);
    if (!vendor) return c.json({ error: 'Vendor not found' }, 404);
    return c.json({ vendor });
  } catch (err) {
    console.error('[GET /api/vendors/:slug]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET /api/vendors/:slug/reviews
vendorRoutes.get('/:slug/reviews', async (c) => {
  try {
    const slug = c.req.param('slug');
    const parsed = vendorReviewsQuerySchema.safeParse(c.req.query());
    if (!parsed.success) return c.json({ error: 'Invalid query' }, 400);

    const { page, limit } = parsed.data;
    const vendorId = await findVendorIdBySlug(slug);
    if (!vendorId) return c.json({ error: 'Vendor not found' }, 404);

    const result = await findVendorReviews(vendorId, page, limit);
    return c.json({
      reviews: result.reviews,
      pagination: { total: result.total, page, limit, pages: Math.ceil(result.total / limit) },
    });
  } catch (err) {
    console.error('[GET /api/vendors/:slug/reviews]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET /api/vendors/:slug/availability
vendorRoutes.get('/:slug/availability', async (c) => {
  try {
    const slug = c.req.param('slug');
    const parsed = availabilityQuerySchema.safeParse({
      month: c.req.query('month') ?? new Date().getMonth() + 1,
      year: c.req.query('year') ?? new Date().getFullYear(),
    });
    if (!parsed.success) return c.json({ error: 'Invalid month/year' }, 400);

    const result = await getPublicAvailability(slug, parsed.data.month, parsed.data.year);
    if (!result) return c.json({ error: 'Vendor not found' }, 404);
    return c.json(result);
  } catch (err) {
    console.error('[GET /api/vendors/:slug/availability]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
