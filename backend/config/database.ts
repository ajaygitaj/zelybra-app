/**
 * Database configuration
 * Re-exports the Drizzle ORM client and schema from the root db/ directory.
 * The db/ directory stays at root to maintain Drizzle Kit compatibility (drizzle.config.ts).
 */
export { db } from '@/db';
export * as schema from '@/db/schema';
