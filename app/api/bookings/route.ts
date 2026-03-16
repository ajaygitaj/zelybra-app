import { NextRequest, NextResponse } from 'next/server';
import { db, bookings, bookingVendors, vendorAvailability, vendorProfiles, users } from '@/db';
import { and, eq, inArray } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { createBookingSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

// ─── GET /api/bookings ────────────────────────────────────────────────────────

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = session.user.id;
    const userRole = (session.user as { role?: string }).role ?? 'user';

    if (userRole === 'vendor') {
      // Find the vendor profile for this user
      const vendorProfile = await db.query.vendorProfiles.findFirst({
        where: eq(vendorProfiles.userId, userId),
        columns: { id: true },
      });

      if (!vendorProfile) return NextResponse.json({ bookings: [] });

      // Get booking IDs where this vendor is assigned
      const bvEntries = await db
        .select({ bookingId: bookingVendors.bookingId })
        .from(bookingVendors)
        .where(eq(bookingVendors.vendorId, vendorProfile.id));

      const bookingIds = bvEntries.map((e) => e.bookingId);
      if (bookingIds.length === 0) return NextResponse.json({ bookings: [] });

      const result = await db.query.bookings.findMany({
        where: inArray(bookings.id, bookingIds),
        with: {
          vendors: { with: { vendor: true } },
          package: true,
        },
        orderBy: (b, { desc }) => [desc(b.createdAt)],
      });

      return NextResponse.json({ bookings: result });
    }

    // Regular user — own bookings only
    const result = await db.query.bookings.findMany({
      where: eq(bookings.userId, userId),
      with: {
        vendors: { with: { vendor: true } },
        package: true,
      },
      orderBy: (b, { desc }) => [desc(b.createdAt)],
    });

    return NextResponse.json({ bookings: result });
  } catch (err) {
    console.error('[GET /api/bookings]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ─── POST /api/bookings ───────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = session.user.id;
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid booking data', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const {
      package_id,
      event_type,
      event_date,
      city,
      guest_count,
      vendor_selections,
      special_requests,
    } = parsed.data;

    // Check vendor availability
    const vendorIds = vendor_selections.map((v) => v.vendor_id);

    const conflicting = await db
      .select({ vendorId: vendorAvailability.vendorId })
      .from(vendorAvailability)
      .where(
        and(
          inArray(vendorAvailability.vendorId, vendorIds),
          eq(vendorAvailability.date, event_date),
          inArray(vendorAvailability.status, ['booked', 'blocked']),
        ),
      );

    if (conflicting.length > 0) {
      return NextResponse.json(
        {
          error: 'One or more vendors are not available on the selected date',
          unavailable_vendor_ids: conflicting.map((c) => c.vendorId),
        },
        { status: 409 },
      );
    }

    // Calculate totals
    const total_amount = vendor_selections.reduce((s, v) => s + v.price, 0);
    const token_percentage = 15;
    const token_amount = Math.round(total_amount * (token_percentage / 100));

    // Insert booking
    const [booking] = await db
      .insert(bookings)
      .values({
        userId,
        packageId: package_id ?? null,
        eventType: event_type,
        eventDate: event_date,
        city,
        guestCount: guest_count,
        status: 'pending_payment',
        totalAmount: total_amount,
        tokenAmount: token_amount,
        tokenPercentage: token_percentage,
        specialRequests: special_requests ?? null,
      })
      .returning();

    // Insert booking_vendors
    await db.insert(bookingVendors).values(
      vendor_selections.map((v) => ({
        bookingId: booking.id,
        vendorId: v.vendor_id,
        serviceCategory: v.service_category,
        price: v.price,
        status: 'pending' as const,
      })),
    );

    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/bookings]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
