/**
 * User Controller — user profile and favorites routes.
 *
 * Routes handled:
 *   GET  /api/user/profile
 *   PATCH /api/user/profile
 *   GET  /api/user/favorites
 *   POST /api/user/favorites
 *   DELETE /api/user/favorites/[vendorId]
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';
import { updateProfileSchema, addFavoriteSchema } from '@/backend/validators/user.validator';
import { requireUser } from '@/backend/middlewares/auth.middleware';
import { withErrorHandler } from '@/backend/middlewares/error.middleware';
import { findUserById, updateUser, getUserFavorites, addFavorite, removeFavorite } from './user.repository';

export const UserController = {
  getProfile: withErrorHandler(requireUser(async (_req, { user }) => {
    const profile = await findUserById(user.id);
    if (!profile) return ApiResponse.error('Profile not found', 404);
    return ApiResponse.ok({ profile });
  })),

  updateProfile: withErrorHandler(requireUser(async (req, { user }) => {
    const body = await req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return ApiResponse.validationError('Invalid data', parsed.error.flatten());
    }
    const updated = await updateUser(user.id, parsed.data);
    return ApiResponse.ok({ profile: updated });
  })),

  getFavorites: withErrorHandler(requireUser(async (_req, { user }) => {
    const result = await getUserFavorites(user.id);
    return ApiResponse.ok({ favorites: result });
  })),

  addFavorite: withErrorHandler(requireUser(async (req, { user }) => {
    const body = await req.json();
    const parsed = addFavoriteSchema.safeParse(body);
    if (!parsed.success) return ApiResponse.error('Invalid input', 400);
    await addFavorite(user.id, parsed.data.vendor_id);
    return ApiResponse.ok({ message: 'Added to favorites' }, 201);
  })),

  removeFavorite: withErrorHandler(requireUser(async (
    _req,
    { user },
    ctx?: { params: Promise<{ vendorId: string }> },
  ) => {
    const { vendorId } = await ctx!.params!;
    await removeFavorite(user.id, vendorId);
    return ApiResponse.ok({ message: 'Removed from favorites' });
  })),
};
