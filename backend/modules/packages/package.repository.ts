/**
 * Package Repository — Drizzle queries for packages table.
 */
import { db } from '@/db';
import { packages } from '@/db/schema';
import { and, eq, gte, lte, asc } from 'drizzle-orm';
import type { PackageFilters } from '@/backend/validators/package.validator';

export async function findPackages(filters: PackageFilters) {
  const { celebration_type, guest_count, tier } = filters;
  const conditions = [eq(packages.isActive, true)];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (celebration_type) conditions.push(eq(packages.celebrationType, celebration_type as any));
  if (tier) conditions.push(eq(packages.tier, tier));
  if (guest_count !== undefined) {
    conditions.push(lte(packages.guestRangeMin, guest_count));
    conditions.push(gte(packages.guestRangeMax, guest_count));
  }
  return db.select().from(packages).where(and(...conditions)).orderBy(asc(packages.sortOrder));
}

export async function findPackageBySlug(slug: string) {
  return db.query.packages.findFirst({
    where: and(eq(packages.slug, slug), eq(packages.isActive, true)),
  });
}

export async function findAllPackages() {
  return db.select().from(packages).orderBy(asc(packages.sortOrder), asc(packages.createdAt));
}

export async function findPackageById(id: string) {
  const [pkg] = await db.select().from(packages).where(eq(packages.id, id));
  return pkg ?? null;
}

export async function createPackage(values: typeof packages.$inferInsert) {
  const [pkg] = await db.insert(packages).values(values).returning();
  return pkg;
}

export async function updatePackage(id: string, values: Partial<typeof packages.$inferInsert>) {
  const [pkg] = await db.update(packages).set(values).where(eq(packages.id, id)).returning();
  return pkg;
}
