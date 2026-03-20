import { Hono } from 'hono';
import { auth } from '@/backend/config/auth.config';
import { getUploadUrl } from '@/backend/modules/upload/upload.service';
import type { SessionUser } from '@/backend/types/auth.types';

export const uploadRoutes = new Hono();

// POST /api/upload
uploadRoutes.post('/', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session?.user) return c.json({ error: 'Unauthorized' }, 401);

  const role = (session.user as SessionUser).role;
  if (role !== 'vendor' && role !== 'admin') {
    return c.json({ error: 'Forbidden' }, 403);
  }

  try {
    const body = await c.req.json() as { filename?: string; contentType?: string; size?: number };
    const result = await getUploadUrl(
      session.user.id,
      body.filename ?? '',
      body.contentType ?? '',
      body.size,
    );
    if ('error' in result) return c.json({ error: result.error }, result.statusCode as 400 | 500);
    return c.json(result);
  } catch (err) {
    console.error('[POST /api/upload]', err);
    return c.json({ error: 'Failed to generate upload URL' }, 500);
  }
});
