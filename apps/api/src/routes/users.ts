import { Hono } from 'hono';
import { auth } from '@/backend/config/auth.config';
import { updateProfileSchema, addFavoriteSchema } from '@/backend/validators/user.validator';
import { findUserById, updateUser, getUserFavorites, addFavorite, removeFavorite } from '@/backend/modules/users/user.repository';

export const userRoutes = new Hono();

// GET /api/user/profile
userRoutes.get('/profile', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: 'Unauthorized' }, 401);

    const profile = await findUserById(session.user.id);
    if (!profile) return c.json({ error: 'Profile not found' }, 404);
    return c.json({ profile });
  } catch (err) {
    console.error('[GET /api/user/profile]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// PATCH /api/user/profile
userRoutes.patch('/profile', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: 'Unauthorized' }, 401);

    const body = await c.req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid data', details: parsed.error.flatten() }, 400);

    const updated = await updateUser(session.user.id, parsed.data);
    return c.json({ profile: updated });
  } catch (err) {
    console.error('[PATCH /api/user/profile]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET /api/user/favorites
userRoutes.get('/favorites', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: 'Unauthorized' }, 401);

    const result = await getUserFavorites(session.user.id);
    return c.json({ favorites: result });
  } catch (err) {
    console.error('[GET /api/user/favorites]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// POST /api/user/favorites
userRoutes.post('/favorites', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: 'Unauthorized' }, 401);

    const body = await c.req.json();
    const parsed = addFavoriteSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid input' }, 400);

    await addFavorite(session.user.id, parsed.data.vendor_id);
    return c.json({ message: 'Added to favorites' }, 201);
  } catch (err) {
    console.error('[POST /api/user/favorites]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// DELETE /api/user/favorites/:vendorId
userRoutes.delete('/favorites/:vendorId', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: 'Unauthorized' }, 401);

    const vendorId = c.req.param('vendorId');
    await removeFavorite(session.user.id, vendorId);
    return c.json({ message: 'Removed from favorites' });
  } catch (err) {
    console.error('[DELETE /api/user/favorites/:vendorId]', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
