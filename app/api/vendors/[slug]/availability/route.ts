import { NextRequest, NextResponse } from 'next/server';
import { db, vendorProfiles, vendorAvailability } from '@/db';
import { and, eq, gte, lte } from 'drizzle-orm';
import { z } from 'zod';

const querySchema = z.object({
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2024).max(2030),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);

    const parsed = querySchema.safeParse({
      month: searchParams.get('month') ?? new Date().getMonth() + 1,
      year: searchParams.get('year') ?? new Date().getFullYear(),
    });

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid month/year' }, { status: 400 });
    }

    const { month, year } = parsed.data;

    const vendor = await db.query.vendorProfiles.findFirst({
      where: eq(vendorProfiles.slug, slug),
      columns: { id: true },
    });

    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found' }, { status: 404 });
    }

    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;

    const availability = await db
      .select({ date: vendorAvailability.date, status: vendorAvailability.status })
      .from(vendorAvailability)
      .where(
        and(
          eq(vendorAvailability.vendorId, vendor.id),
          gte(vendorAvailability.date, startDate),
          lte(vendorAvailability.date, endDate),
        ),
      );

    const availabilityMap: Record<string, string> = {};
    for (const entry of availability) {
      availabilityMap[entry.date] = entry.status;
    }

    return NextResponse.json({ availability: availabilityMap, month, year });
  } catch (err) {
    console.error('[GET /api/vendors/[slug]/availability]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
