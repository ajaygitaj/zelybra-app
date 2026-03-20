/**
 * Calendar Service — availability business logic.
 */
import { getAvailabilityMap, upsertAvailability, getVendorIdBySlug, getAvailabilityRange } from './calendar.repository';
import { dateToLocalStr } from '@/backend/utils/date';

export async function getPublicAvailability(slug: string, month: number, year: number) {
  const vendorId = await getVendorIdBySlug(slug);
  if (!vendorId) return null;
  const availability = await getAvailabilityMap(vendorId, month, year);
  return { availability, month, year };
}

export async function setVendorAvailability(
  vendorId: string,
  date: string,
  status: 'available' | 'blocked',
) {
  await upsertAvailability(vendorId, date, status);
  return { success: true, date, status };
}

export async function getVendorAvailabilityRange(vendorId: string) {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const endDate = new Date(now.getFullYear(), now.getMonth() + 4, 0);

  const startStr = dateToLocalStr(startDate);
  const endStr = dateToLocalStr(endDate);

  return getAvailabilityRange(vendorId, startStr, endStr);
}
