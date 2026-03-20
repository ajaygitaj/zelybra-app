/**
 * Pagination helpers for query parameter parsing.
 */

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

/**
 * Parse page/limit from URLSearchParams with safe defaults.
 * page >= 1, limit clamped to [1, maxLimit].
 */
export function parsePagination(
  searchParams: URLSearchParams,
  defaultLimit = 20,
  maxLimit = 100,
): PaginationParams {
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
  const limit = Math.min(maxLimit, Math.max(1, parseInt(searchParams.get('limit') ?? String(defaultLimit))));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}
