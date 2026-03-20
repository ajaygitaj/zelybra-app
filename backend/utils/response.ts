/**
 * Standardized API response builders.
 * All route handlers should use these instead of raw NextResponse.json().
 */
import { NextResponse } from 'next/server';

export const ApiResponse = {
  /** 200 OK with data */
  ok: <T>(data: T, status = 200) => NextResponse.json(data, { status }),

  /** 4xx/5xx error response */
  error: (message: string, status = 400) =>
    NextResponse.json({ error: message }, { status }),

  /** 400 with validation details */
  validationError: (message: string, details: unknown) =>
    NextResponse.json({ error: message, details }, { status: 400 }),

  /** Paginated list response */
  paginated: <T>(
    items: T[],
    total: number,
    page: number,
    limit: number,
  ) =>
    NextResponse.json({
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    }),
};
