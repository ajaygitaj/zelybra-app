import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { asc } from 'drizzle-orm';
import { PREVIEW_PACKAGES } from '@/lib/admin-preview-data';

export const dynamic = 'force-dynamic';

async function requireAdmin(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user || session.user.role !== 'admin') return null;
  return session.user;
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

export async function GET(request: NextRequest) {
  if (process.env.ADMIN_DEV_PREVIEW === 'true') {
    return NextResponse.json(PREVIEW_PACKAGES);
  }

  const user = await requireAdmin(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const packages = await db
      .select()
      .from(schema.packages)
      .orderBy(asc(schema.packages.sortOrder), asc(schema.packages.createdAt));

    return NextResponse.json({ packages });
  } catch (error) {
    console.error('[admin/packages] GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const user = await requireAdmin(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      name,
      celebrationType,
      tier,
      basePrice,
      guestRangeMin,
      guestRangeMax,
      description,
      shortDescription,
      coverImage,
      services,
      isActive,
      sortOrder,
    } = body;

    if (!name || !celebrationType || !tier || !basePrice) {
      return NextResponse.json(
        { error: 'Missing required fields: name, celebrationType, tier, basePrice' },
        { status: 400 }
      );
    }

    const baseSlug = generateSlug(name);
    // Ensure slug uniqueness by appending a timestamp if needed
    const slug = `${baseSlug}-${Date.now()}`;

    const [newPackage] = await db
      .insert(schema.packages)
      .values({
        name,
        slug,
        celebrationType,
        tier,
        basePrice: parseInt(basePrice),
        guestRangeMin: guestRangeMin ? parseInt(guestRangeMin) : 0,
        guestRangeMax: guestRangeMax ? parseInt(guestRangeMax) : 9999,
        description: description ?? null,
        shortDescription: shortDescription ?? null,
        coverImage: coverImage ?? null,
        services: services ?? [],
        isActive: isActive !== undefined ? isActive : true,
        sortOrder: sortOrder ? parseInt(sortOrder) : 0,
      })
      .returning();

    return NextResponse.json(newPackage, { status: 201 });
  } catch (error) {
    console.error('[admin/packages] POST Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
