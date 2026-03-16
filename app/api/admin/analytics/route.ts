import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq, and, desc, count, sum, sql, gte } from 'drizzle-orm';
import { headers } from 'next/headers';
import { PREVIEW_ANALYTICS } from '@/lib/admin-preview-data';

export const dynamic = 'force-dynamic';

async function requireAdmin(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user || session.user.role !== 'admin') return null;
  return session.user;
}

export async function GET(request: NextRequest) {
  if (process.env.ADMIN_DEV_PREVIEW === 'true') {
    return NextResponse.json(PREVIEW_ANALYTICS);
  }

  const user = await requireAdmin(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Total bookings
    const [totalBookingsResult] = await db
      .select({ count: count() })
      .from(schema.bookings);
    const totalBookings = totalBookingsResult?.count ?? 0;

    // Active bookings (not completed/cancelled/disputed)
    const [activeBookingsResult] = await db
      .select({ count: count() })
      .from(schema.bookings)
      .where(
        sql`${schema.bookings.status} IN ('draft', 'vendor_selection', 'pending_payment', 'token_paid', 'confirmed', 'event_day')`
      );
    const activeBookings = activeBookingsResult?.count ?? 0;

    // Completed bookings
    const [completedBookingsResult] = await db
      .select({ count: count() })
      .from(schema.bookings)
      .where(eq(schema.bookings.status, 'completed'));
    const completedBookings = completedBookingsResult?.count ?? 0;

    // GMV - sum of completed payments
    const [gmvResult] = await db
      .select({ total: sum(schema.payments.amount) })
      .from(schema.payments)
      .where(eq(schema.payments.status, 'completed'));
    const gmv = Number(gmvResult?.total ?? 0);

    // Total vendors
    const [totalVendorsResult] = await db
      .select({ count: count() })
      .from(schema.vendorProfiles);
    const totalVendors = totalVendorsResult?.count ?? 0;

    // Pending vendors
    const [pendingVendorsResult] = await db
      .select({ count: count() })
      .from(schema.vendorProfiles)
      .where(eq(schema.vendorProfiles.verificationStatus, 'pending'));
    const pendingVendors = pendingVendorsResult?.count ?? 0;

    // Approved vendors
    const [approvedVendorsResult] = await db
      .select({ count: count() })
      .from(schema.vendorProfiles)
      .where(eq(schema.vendorProfiles.verificationStatus, 'approved'));
    const approvedVendors = approvedVendorsResult?.count ?? 0;

    // Total users
    const [totalUsersResult] = await db
      .select({ count: count() })
      .from(schema.users);
    const totalUsers = totalUsersResult?.count ?? 0;

    // Conversion funnel - count each booking status
    const funnelStatuses = [
      'draft',
      'vendor_selection',
      'pending_payment',
      'token_paid',
      'confirmed',
      'completed',
    ] as const;

    const conversionFunnel: Record<string, number> = {};
    for (const status of funnelStatuses) {
      const [result] = await db
        .select({ count: count() })
        .from(schema.bookings)
        .where(eq(schema.bookings.status, status));
      conversionFunnel[status] = result?.count ?? 0;
    }

    // Recent bookings (last 5) with user name
    const recentBookings = await db
      .select({
        id: schema.bookings.id,
        eventType: schema.bookings.eventType,
        eventDate: schema.bookings.eventDate,
        city: schema.bookings.city,
        guestCount: schema.bookings.guestCount,
        status: schema.bookings.status,
        totalAmount: schema.bookings.totalAmount,
        createdAt: schema.bookings.createdAt,
        userName: schema.users.fullName,
        userEmail: schema.users.email,
      })
      .from(schema.bookings)
      .leftJoin(schema.users, eq(schema.bookings.userId, schema.users.id))
      .orderBy(desc(schema.bookings.createdAt))
      .limit(5);

    // Monthly GMV - last 12 months
    const monthlyGmvRaw = await db
      .select({
        month: sql<string>`TO_CHAR(${schema.payments.createdAt}, 'Mon YYYY')`,
        monthNum: sql<string>`TO_CHAR(${schema.payments.createdAt}, 'YYYY-MM')`,
        gmv: sum(schema.payments.amount),
      })
      .from(schema.payments)
      .where(
        and(
          eq(schema.payments.status, 'completed'),
          gte(schema.payments.createdAt, sql`NOW() - INTERVAL '12 months'`)
        )
      )
      .groupBy(
        sql`TO_CHAR(${schema.payments.createdAt}, 'Mon YYYY')`,
        sql`TO_CHAR(${schema.payments.createdAt}, 'YYYY-MM')`
      )
      .orderBy(sql`TO_CHAR(${schema.payments.createdAt}, 'YYYY-MM')`);

    const monthlyGmv = monthlyGmvRaw.map((row) => ({
      month: row.month,
      gmv: Number(row.gmv ?? 0),
    }));

    return NextResponse.json({
      totalBookings,
      activeBookings,
      completedBookings,
      gmv,
      totalVendors,
      pendingVendors,
      approvedVendors,
      totalUsers,
      conversionFunnel,
      recentBookings,
      monthlyGmv,
    });
  } catch (error) {
    console.error('[admin/analytics] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
