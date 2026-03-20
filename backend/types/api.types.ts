/**
 * Shared API response and route handler TypeScript types.
 */
import type { NextRequest, NextResponse } from 'next/server';

/** Standard paginated response envelope */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

/** Next.js App Router route handler function signature */
export type RouteHandler<TParams = Record<string, string>> = (
  req: NextRequest,
  ctx?: { params?: Promise<TParams> },
) => Promise<NextResponse>;
