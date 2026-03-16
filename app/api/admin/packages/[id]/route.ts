import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

async function requireAdmin(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user || session.user.role !== 'admin') return null;
  return session.user;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const [pkg] = await db
      .select()
      .from(schema.packages)
      .where(eq(schema.packages.id, id));

    if (!pkg) {
      return NextResponse.json({ error: 'Package not found' }, { status: 404 });
    }

    return NextResponse.json(pkg);
  } catch (error) {
    console.error('[admin/packages/[id]] GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const [existing] = await db
      .select()
      .from(schema.packages)
      .where(eq(schema.packages.id, id));

    if (!existing) {
      return NextResponse.json({ error: 'Package not found' }, { status: 404 });
    }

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

    const updates: Partial<typeof schema.packages.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (name !== undefined) updates.name = name;
    if (celebrationType !== undefined) updates.celebrationType = celebrationType;
    if (tier !== undefined) updates.tier = tier;
    if (basePrice !== undefined) updates.basePrice = parseInt(basePrice);
    if (guestRangeMin !== undefined) updates.guestRangeMin = parseInt(guestRangeMin);
    if (guestRangeMax !== undefined) updates.guestRangeMax = parseInt(guestRangeMax);
    if (description !== undefined) updates.description = description;
    if (shortDescription !== undefined) updates.shortDescription = shortDescription;
    if (coverImage !== undefined) updates.coverImage = coverImage;
    if (services !== undefined) updates.services = services;
    if (isActive !== undefined) updates.isActive = isActive;
    if (sortOrder !== undefined) updates.sortOrder = parseInt(sortOrder);

    const [updatedPackage] = await db
      .update(schema.packages)
      .set(updates)
      .where(eq(schema.packages.id, id))
      .returning();

    return NextResponse.json(updatedPackage);
  } catch (error) {
    console.error('[admin/packages/[id]] PATCH Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const [existing] = await db
      .select()
      .from(schema.packages)
      .where(eq(schema.packages.id, id));

    if (!existing) {
      return NextResponse.json({ error: 'Package not found' }, { status: 404 });
    }

    // Soft delete: set isActive = false
    const [updatedPackage] = await db
      .update(schema.packages)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(schema.packages.id, id))
      .returning();

    return NextResponse.json({ success: true, package: updatedPackage });
  } catch (error) {
    console.error('[admin/packages/[id]] DELETE Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
