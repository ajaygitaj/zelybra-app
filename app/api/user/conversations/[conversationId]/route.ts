import { auth } from '@/backend/config/auth.config';
import { ApiResponse } from '@/backend/utils/response';
import { getUserConversation, sendUserMessage } from '@/backend/modules/vendor-portal/vendor-portal.service';
import type { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, ctx: { params: Promise<{ conversationId: string }> }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) return ApiResponse.error('Unauthorized', 401);
    const { conversationId } = await ctx.params;
    const result = await getUserConversation(conversationId, session.user.id as string);
    if ('error' in result) return ApiResponse.error((result as { error: string }).error, (result as { statusCode: number }).statusCode);
    return ApiResponse.ok(result);
  } catch (err) {
    console.error('[user/conversations/:id] GET:', err);
    return ApiResponse.error('Internal server error', 500);
  }
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ conversationId: string }> }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) return ApiResponse.error('Unauthorized', 401);
    const { conversationId } = await ctx.params;
    const { content } = await req.json();
    const result = await sendUserMessage(conversationId, session.user.id as string, content);
    if ('error' in result) return ApiResponse.error((result as { error: string }).error, (result as { statusCode: number }).statusCode);
    return ApiResponse.ok((result as { message: unknown }).message, 201);
  } catch (err) {
    console.error('[user/conversations/:id] POST:', err);
    return ApiResponse.error('Internal server error', 500);
  }
}
