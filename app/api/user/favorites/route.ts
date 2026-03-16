import { NextRequest, NextResponse } from 'next/server';
import { db, favorites, vendorProfiles } from '@/db';
import { eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userFavorites = await db.query.favorites.findMany({
      where: eq(favorites.userId, session.user.id),
      with: {
        vendor: {
          columns: {
            id: true, businessName: true, slug: true, category: true,
            cities: true, coverImage: true, minPrice: true, trustTier: true,
          },
        },
      },
      orderBy: (f, { desc }) => [desc(f.createdAt)],
    });

    return NextResponse.json({ favorites: userFavorites });
  } catch (err) {
    console.error('[GET /api/user/favorites]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

const addFavoriteSchema = z.object({ vendor_id: z.string().uuid() });

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const parsed = addFavoriteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    await db
      .insert(favorites)
      .values({ userId: session.user.id, vendorId: parsed.data.vendor_id })
      .onConflictDoNothing();

    return NextResponse.json({ message: 'Added to favorites' }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/user/favorites]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
