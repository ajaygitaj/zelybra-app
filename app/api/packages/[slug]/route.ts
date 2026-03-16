import { NextRequest, NextResponse } from 'next/server';
import { db, packages } from '@/db';
import { and, eq } from 'drizzle-orm';

export const revalidate = 600;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;

    const pkg = await db.query.packages.findFirst({
      where: and(eq(packages.slug, slug), eq(packages.isActive, true)),
    });

    if (!pkg) {
      return NextResponse.json({ error: 'Package not found' }, { status: 404 });
    }

    return NextResponse.json({ package: pkg });
  } catch (err) {
    console.error('[GET /api/packages/[slug]]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
