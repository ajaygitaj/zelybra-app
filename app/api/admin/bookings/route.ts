import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq, desc, count, and, sql } from 'drizzle-orm';
import { PREVIEW_BOOKINGS } from '@/lib/admin-preview-data';

export const dynamic = 'force-dynamic';

async function requireAdmin(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user || session.user.role !== 'admin') return null;
  return session.user;
}

export async function GET(request: NextRequest) {
  if (process.env.ADMIN_DEV_PREVIEW === 'true') {
    return NextResponse.json(PREVIEW_BOOKINGS);
  }

  const user = await requireAdmin(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search') ?? '';
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '20')));
    const offset = (page - 1) * limit;

    const conditions = [];

    if (status) {
      conditions.push(eq(schema.bookings.status, status as typeof schema.bookings.status._.data));
    }

    if (search) {
      conditions.push(
        sql`(${schema.users.fullName} ILIKE ${`%${search}%`} OR ${schema.bookings.city} ILIKE ${`%${search}%`} OR ${schema.users.email} ILIKE ${`%${search}%`})`
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(schema.bookings)
      .leftJoin(schema.users, eq(schema.bookings.userId, schema.users.id))
      .where(whereClause);

    const total = totalResult?.count ?? 0;

    const bookings = await db
      .select({
        id: schema.bookings.id,
        eventType: schema.bookings.eventType,
        eventDate: schema.bookings.eventDate,
        city: schema.bookings.city,
        guestCount: schema.bookings.guestCount,
        status: schema.bookings.status,
        totalAmount: schema.bookings.totalAmount,
        tokenAmount: schema.bookings.tokenAmount,
        specialRequests: schema.bookings.specialRequests,
        createdAt: schema.bookings.createdAt,
        updatedAt: schema.bookings.updatedAt,
        userId: schema.bookings.userId,
        packageId: schema.bookings.packageId,
        userFullName: schema.users.fullName,
        userEmail: schema.users.email,
        userPhone: schema.users.phone,
      })
      .from(schema.bookings)
      .leftJoin(schema.users, eq(schema.bookings.userId, schema.users.id))
      .where(whereClause)
      .orderBy(desc(schema.bookings.createdAt))
      .limit(limit)
      .offset(offset);

    const formattedBookings = bookings.map((b) => ({
      id: b.id,
      eventType: b.eventType,
      eventDate: b.eventDate,
      city: b.city,
      guestCount: b.guestCount,
      status: b.status,
      totalAmount: b.totalAmount,
      tokenAmount: b.tokenAmount,
      specialRequests: b.specialRequests,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
      packageId: b.packageId,
      user: {
        id: b.userId,
        fullName: b.userFullName,
        email: b.userEmail,
        phone: b.userPhone,
      },
    }));

    return NextResponse.json({
      bookings: formattedBookings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[admin/bookings] GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
