import { auth } from '@/backend/config/auth.config';
import { ApiResponse } from '@/backend/utils/response';
import { listUserConversations, startOrGetConversation } from '@/backend/modules/vendor-portal/vendor-portal.service';
import type { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) return ApiResponse.error('Unauthorized', 401);
    const threads = await listUserConversations(session.user.id as string);
    return ApiResponse.ok(threads);
  } catch (err) {
    console.error('[user/conversations] GET:', err);
    return ApiResponse.error('Internal server error', 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) return ApiResponse.error('Unauthorized', 401);
    const { vendorProfileId } = await req.json();
    if (!vendorProfileId) return ApiResponse.error('vendorProfileId is required', 400);
    const result = await startOrGetConversation(session.user.id as string, vendorProfileId);
    return ApiResponse.ok(result);
  } catch (err) {
    console.error('[user/conversations] POST:', err);
    return ApiResponse.error('Internal server error', 500);
  }
}
