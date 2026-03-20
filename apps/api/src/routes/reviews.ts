import { Hono } from 'hono';
import { auth } from '@/backend/config/auth.config';
import { createReviewSchema } from '@/backend/validators/review.validator';
import { submitReview } from '@/backend/modules/reviews/review.service';

export const reviewRoutes = new Hono();

// POST /api/reviews
reviewRoutes.post('/', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session?.user) return c.json({ error: 'Sign in to leave a review.' }, 401);

    const body = await c.req.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: parsed.error.errors[0]?.message ?? 'Invalid input' }, 422);
    }

    const result = await submitReview(session.user.id as string, parsed.data);
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 403 | 404 | 422 | 500);
    return c.json({ success: true, review: result.review }, 201);
  } catch (err) {
    console.error('[POST /api/reviews]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
