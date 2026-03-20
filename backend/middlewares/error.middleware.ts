/**
 * Global error handler HOF.
 *
 * Wraps any route handler to catch unhandled errors and return a consistent
 * 500 response. Combine with auth middleware:
 *
 *   export const GET = withErrorHandler(requireUser(async (req, ctx) => { ... }));
 */
import type { NextRequest } from 'next/server';
import { ApiResponse } from '@/backend/utils/response';

type AnyHandler = (req: NextRequest, ctx?: unknown) => Promise<Response>;

export function withErrorHandler(handler: AnyHandler, label?: string): AnyHandler {
  return async (req: NextRequest, ctx?: unknown) => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      console.error(`[API Error]${label ? ` [${label}]` : ''}`, err);
      return ApiResponse.error('Internal server error', 500);
    }
  };
}
