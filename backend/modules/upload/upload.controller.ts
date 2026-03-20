/**
 * Upload Controller
 *
 * Routes handled:
 *   POST /api/upload
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
import { auth } from '@/backend/config/auth.config';
import { getUploadUrl } from './upload.service';
import type { SessionUser } from '@/backend/types/auth.types';

export const UploadController = {
  async createUploadUrl(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) return ApiResponse.error('Unauthorized', 401);

    const role = (session.user as SessionUser).role;
    if (role !== 'vendor' && role !== 'admin') {
      return ApiResponse.error('Forbidden', 403);
    }

    try {
      const body = await req.json() as { filename?: string; contentType?: string; size?: number };
      const result = await getUploadUrl(session.user.id, body.filename ?? '', body.contentType ?? '', body.size);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok(result);
    } catch (err) {
      console.error('[POST /api/upload]', err);
      return ApiResponse.error('Failed to generate upload URL', 500);
    }
  },
};
