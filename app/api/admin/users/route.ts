import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq, desc, count, and, sql } from 'drizzle-orm';
import { PREVIEW_USERS } from '@/lib/admin-preview-data';

export const dynamic = 'force-dynamic';

async function requireAdmin(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user || session.user.role !== 'admin') return null;
  return session.user;
}

export async function GET(request: NextRequest) {
  if (process.env.ADMIN_DEV_PREVIEW === 'true') {
    return NextResponse.json(PREVIEW_USERS);
  }

  const user = await requireAdmin(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role') as 'user' | 'vendor' | 'admin' | null;
    const search = searchParams.get('search') ?? '';
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '20')));
    const offset = (page - 1) * limit;

    const conditions = [];

    if (role) {
      conditions.push(eq(schema.users.role, role));
    }

    if (search) {
      conditions.push(
        sql`(${schema.users.fullName} ILIKE ${`%${search}%`} OR ${schema.users.email} ILIKE ${`%${search}%`} OR ${schema.users.phone} ILIKE ${`%${search}%`})`
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(schema.users)
      .where(whereClause);

    const total = totalResult?.count ?? 0;

    const usersWithBookings = await db
      .select({
        id: schema.users.id,
        fullName: schema.users.fullName,
        email: schema.users.email,
        phone: schema.users.phone,
        city: schema.users.city,
        role: schema.users.role,
        avatarUrl: schema.users.avatarUrl,
        createdAt: schema.users.createdAt,
        bookingCount: sql<number>`COUNT(DISTINCT ${schema.bookings.id})`,
      })
      .from(schema.users)
      .leftJoin(schema.bookings, eq(schema.users.id, schema.bookings.userId))
      .where(whereClause)
      .groupBy(schema.users.id)
      .orderBy(desc(schema.users.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      users: usersWithBookings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[admin/users] GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const user = await requireAdmin(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { userId, role } = body;

    if (!userId || !role) {
      return NextResponse.json({ error: 'userId and role are required' }, { status: 400 });
    }

    const validRoles = ['user', 'vendor', 'admin'];
    if (!validRoles.includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, userId));

    if (!existing) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const [updatedUser] = await db
      .update(schema.users)
      .set({ role, updatedAt: new Date() })
      .where(eq(schema.users.id, userId))
      .returning();

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error('[admin/users] PATCH Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
