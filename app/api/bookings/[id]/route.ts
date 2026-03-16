import { NextRequest, NextResponse } from 'next/server';
import { db, bookings, bookingVendors, vendorProfiles } from '@/db';
import { eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { updateBookingSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

// ─── GET /api/bookings/[id] ───────────────────────────────────────────────────

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = session.user.id;
    const userRole = (session.user as { role?: string }).role ?? 'user';

    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, id),
      with: {
        vendors: { with: { vendor: true } },
        package: true,
        payments: true,
        messages: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Authorization check
    if (booking.userId !== userId && userRole !== 'admin') {
      // Check if user is an assigned vendor
      const vendorProfile = await db.query.vendorProfiles.findFirst({
        where: eq(vendorProfiles.userId, userId),
        columns: { id: true },
      });

      const isAssigned = booking.vendors.some(
        (bv) => bv.vendorId === vendorProfile?.id,
      );

      if (!isAssigned) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    return NextResponse.json({ booking });
  } catch (err) {
    console.error('[GET /api/bookings/[id]]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ─── PATCH /api/bookings/[id] ─────────────────────────────────────────────────

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = session.user.id;
    const userRole = (session.user as { role?: string }).role ?? 'user';

    const body = await request.json();
    const parsed = updateBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid data', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    // Verify ownership
    const existing = await db.query.bookings.findFirst({
      where: eq(bookings.id, id),
      columns: { userId: true, status: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (existing.userId !== userId && userRole !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const [updated] = await db
      .update(bookings)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();

    return NextResponse.json({ booking: updated });
  } catch (err) {
    console.error('[PATCH /api/bookings/[id]]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
