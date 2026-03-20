/**
 * Calendar Repository — vendorAvailability DB queries.
 */
import { db } from '@/db';
import { vendorAvailability, vendorProfiles } from '@/db/schema';
import { and, eq, gte, lte } from 'drizzle-orm';

export async function getAvailabilityMap(
  vendorId: string,
  month: number,
  year: number,
): Promise<Record<string, string>> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

  const rows = await db
    .select({ date: vendorAvailability.date, status: vendorAvailability.status })
    .from(vendorAvailability)
    .where(
      and(
        eq(vendorAvailability.vendorId, vendorId),
        gte(vendorAvailability.date, startDate),
        lte(vendorAvailability.date, endDate),
      ),
    );

  const map: Record<string, string> = {};
  for (const row of rows) map[row.date] = row.status;
  return map;
}

export async function upsertAvailability(
  vendorId: string,
  date: string,
  status: 'available' | 'blocked',
) {
  await db
    .insert(vendorAvailability)
    .values({ vendorId, date, status })
    .onConflictDoUpdate({
      target: [vendorAvailability.vendorId, vendorAvailability.date],
      set: { status },
    });
}

export async function getVendorIdBySlug(slug: string): Promise<string | null> {
  const result = await db.query.vendorProfiles.findFirst({
    where: eq(vendorProfiles.slug, slug),
    columns: { id: true },
  });
  return result?.id ?? null;
}

/** Get availability rows for a vendor in a date range (used by vendor portal) */
export async function getAvailabilityRange(vendorId: string, startStr: string, endStr: string) {
  return db
    .select({
      date: vendorAvailability.date,
      status: vendorAvailability.status,
      bookingId: vendorAvailability.bookingId,
    })
    .from(vendorAvailability)
    .where(
      and(
        eq(vendorAvailability.vendorId, vendorId),
        gte(vendorAvailability.date, startStr),
        lte(vendorAvailability.date, endStr),
      ),
    );
}
