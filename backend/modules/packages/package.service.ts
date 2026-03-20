/**
 * Package Service — business logic for packages.
 */
import { findPackages, findPackageBySlug } from './package.repository';
import type { PackageFilters } from '@/backend/validators/package.validator';

export async function listPackages(filters: PackageFilters) {
  return findPackages(filters);
}

export async function getPackageBySlug(slug: string) {
  return findPackageBySlug(slug);
}
