import { NextRequest, NextResponse } from 'next/server';
import { db, favorites } from '@/db';
import { and, eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ vendorId: string }> },
) {
  try {
    const { vendorId } = await params;
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await db
      .delete(favorites)
      .where(
        and(
          eq(favorites.userId, session.user.id),
          eq(favorites.vendorId, vendorId),
        ),
      );

    return NextResponse.json({ message: 'Removed from favorites' });
  } catch (err) {
    console.error('[DELETE /api/user/favorites/[vendorId]]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
