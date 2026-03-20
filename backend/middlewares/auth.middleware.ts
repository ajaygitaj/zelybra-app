/**
 * Auth middleware HOFs (Higher-Order Functions).
 *
 * Usage:
 *   export const GET = withErrorHandler(requireUser(async (req, { user }) => { ... }));
 *   export const POST = withErrorHandler(requireVendor(async (req, { user, vendorId }) => { ... }));
 *   export const DELETE = withErrorHandler(requireAdmin(async (req, { user }) => { ... }));
 */
import type { NextRequest } from 'next/server';
import { auth } from '@/backend/config/auth.config';
import { vendorAuth } from '@/backend/config/vendor-auth.config';
import { adminAuth } from '@/backend/config/admin-auth.config';
import { ApiResponse } from '@/backend/utils/response';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq } from 'drizzle-orm';
import type { SessionUser, AuthContext, VendorAuthContext } from '@/backend/types/auth.types';

type UserHandler = (req: NextRequest, ctx: AuthContext) => Promise<Response>;
type VendorHandler = (req: NextRequest, ctx: VendorAuthContext) => Promise<Response>;

/** Require any authenticated user (any role). */
export function requireUser(handler: UserHandler) {
  return async (req: NextRequest) => {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) return ApiResponse.error('Unauthorized', 401);
    return handler(req, { user: session.user as SessionUser });
  };
}

/**
 * Require vendor or admin role.
 * Resolves vendorId from vendorProfiles and passes it in context.
 */
export function requireVendor(handler: VendorHandler) {
  return async (req: NextRequest) => {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) return ApiResponse.error('Unauthorized', 401);

    const user = session.user as SessionUser;
    const role = user.role;
    if (role !== 'vendor' && role !== 'admin') {
      return ApiResponse.error('Forbidden', 403);
    }

    const profiles = await db
      .select({ id: schema.vendorProfiles.id })
      .from(schema.vendorProfiles)
      .where(eq(schema.vendorProfiles.userId, user.id))
      .limit(1);

    if (!profiles.length) {
      return ApiResponse.error('Vendor profile not found', 404);
    }

    return handler(req, { user, vendorId: profiles[0].id });
  };
}

/**
 * Require vendor portal auth (uses vendorAuth with zelybra-vendor cookie).
 * Use this for routes called from the vendor dashboard.
 */
export function requireVendorPortalAuth(handler: VendorHandler) {
  return async (req: NextRequest) => {
    const session = await vendorAuth.api.getSession({ headers: req.headers });
    if (!session?.user) return ApiResponse.error('Unauthorized', 401);

    const user = session.user as SessionUser;
    if (user.role !== 'vendor' && user.role !== 'admin') {
      return ApiResponse.error('Forbidden', 403);
    }

    const profiles = await db
      .select({ id: schema.vendorProfiles.id })
      .from(schema.vendorProfiles)
      .where(eq(schema.vendorProfiles.userId, user.id))
      .limit(1);

    if (!profiles.length) {
      return ApiResponse.error('Vendor profile not found', 404);
    }

    return handler(req, { user, vendorId: profiles[0].id });
  };
}

/** Require admin role only (uses main auth). */
export function requireAdmin(handler: UserHandler) {
  return async (req: NextRequest) => {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) return ApiResponse.error('Unauthorized', 401);

    const user = session.user as SessionUser;
    if (user.role !== 'admin') return ApiResponse.error('Forbidden', 403);

    return handler(req, { user });
  };
}

/**
 * Require admin portal auth (uses adminAuth with zelybra-admin cookie).
 * Use this for routes called from the admin dashboard.
 */
export function requireAdminPortalAuth(handler: UserHandler) {
  return async (req: NextRequest) => {
    const session = await adminAuth.api.getSession({ headers: req.headers });
    if (!session?.user) return ApiResponse.error('Unauthorized', 401);

    const user = session.user as SessionUser;
    if (user.role !== 'admin') return ApiResponse.error('Forbidden', 403);

    return handler(req, { user });
  };
}
