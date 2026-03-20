/**
 * Timezone-safe date string utilities.
 *
 * WHY: new Date(y, m, d).toISOString() converts to UTC before extracting the date string,
 * causing a 1-day shift for users in UTC+ timezones (e.g., IST = UTC+5:30).
 * Always use local getters (getFullYear/getMonth/getDate) to build YYYY-MM-DD strings.
 */

/** Build a YYYY-MM-DD string from local year/month(1-indexed)/day values — no UTC shift. */
export function toLocalDateStr(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Build a YYYY-MM-DD string from a Date object using local timezone getters. */
export function dateToLocalStr(date: Date): string {
  return toLocalDateStr(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

/** Human-readable relative time (e.g. "5 minutes ago") */
export function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  return `${Math.floor(seconds / 86400)} days ago`;
}
