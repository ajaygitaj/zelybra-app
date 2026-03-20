/**
 * Review Controller
 *
 * Routes handled:
 *   POST /api/reviews
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
import { auth } from '@/backend/config/auth.config';
import { createReviewSchema } from '@/backend/validators/review.validator';
import { submitReview } from './review.service';

export const ReviewController = {
  async create(req: NextRequest) {
    try {
      const session = await auth.api.getSession({ headers: req.headers });
      if (!session?.user) return ApiResponse.error('Sign in to leave a review.', 401);

      const body = await req.json();
      const parsed = createReviewSchema.safeParse(body);
      if (!parsed.success) {
        return ApiResponse.error(parsed.error.errors[0]?.message ?? 'Invalid input', 422);
      }

      const result = await submitReview(session.user.id as string, parsed.data);
      if ('error' in result) return ApiResponse.error(result.error!, result.statusCode);
      return ApiResponse.ok({ success: true, review: result.review }, 201);
    } catch (err) {
      console.error('[POST /api/reviews]', err);
      return ApiResponse.error('Internal server error', 500);
    }
  },
};
