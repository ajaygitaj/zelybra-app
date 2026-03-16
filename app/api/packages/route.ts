export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, packages } from '@/db';
import { and, eq, gte, lte, asc } from 'drizzle-orm';
import { packageFiltersSchema } from '@/lib/validations';

export const revalidate = 600;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = packageFiltersSchema.safeParse(Object.fromEntries(searchParams));

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid filters' }, { status: 400 });
    }

    const { celebration_type, guest_count, tier } = parsed.data;

    const conditions = [eq(packages.isActive, true)];

    if (celebration_type) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      conditions.push(eq(packages.celebrationType, celebration_type as any));
    }
    if (tier) {
      conditions.push(eq(packages.tier, tier));
    }
    if (guest_count !== undefined) {
      conditions.push(lte(packages.guestRangeMin, guest_count));
      conditions.push(gte(packages.guestRangeMax, guest_count));
    }

    const result = await db
      .select()
      .from(packages)
      .where(and(...conditions))
      .orderBy(asc(packages.sortOrder));

    return NextResponse.json({ packages: result });
  } catch (err) {
    console.error('[GET /api/packages]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
