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
    const [booking] = await db
      .select({
        id: schema.bookings.id,
        eventType: schema.bookings.eventType,
        eventDate: schema.bookings.eventDate,
        city: schema.bookings.city,
        guestCount: schema.bookings.guestCount,
        status: schema.bookings.status,
        totalAmount: schema.bookings.totalAmount,
        tokenAmount: schema.bookings.tokenAmount,
        tokenPercentage: schema.bookings.tokenPercentage,
        specialRequests: schema.bookings.specialRequests,
        metadata: schema.bookings.metadata,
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
      .where(eq(schema.bookings.id, id));

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Get vendor breakdown
    const vendorBreakdown = await db
      .select({
        id: schema.bookingVendors.id,
        serviceCategory: schema.bookingVendors.serviceCategory,
        price: schema.bookingVendors.price,
        status: schema.bookingVendors.status,
        vendorNotes: schema.bookingVendors.vendorNotes,
        vendorId: schema.bookingVendors.vendorId,
        vendorBusinessName: schema.vendorProfiles.businessName,
        vendorSlug: schema.vendorProfiles.slug,
        vendorTrustTier: schema.vendorProfiles.trustTier,
        vendorCoverImage: schema.vendorProfiles.coverImage,
      })
      .from(schema.bookingVendors)
      .leftJoin(schema.vendorProfiles, eq(schema.bookingVendors.vendorId, schema.vendorProfiles.id))
      .where(eq(schema.bookingVendors.bookingId, id));

    // Get payments
    const payments = await db
      .select()
      .from(schema.payments)
      .where(eq(schema.payments.bookingId, id));

    return NextResponse.json({
      id: booking.id,
      eventType: booking.eventType,
      eventDate: booking.eventDate,
      city: booking.city,
      guestCount: booking.guestCount,
      status: booking.status,
      totalAmount: booking.totalAmount,
      tokenAmount: booking.tokenAmount,
      tokenPercentage: booking.tokenPercentage,
      specialRequests: booking.specialRequests,
      metadata: booking.metadata,
      createdAt: booking.createdAt,
      updatedAt: booking.updatedAt,
      packageId: booking.packageId,
      user: {
        id: booking.userId,
        fullName: booking.userFullName,
        email: booking.userEmail,
        phone: booking.userPhone,
      },
      vendors: vendorBreakdown.map((v) => ({
        id: v.id,
        serviceCategory: v.serviceCategory,
        price: v.price,
        status: v.status,
        vendorNotes: v.vendorNotes,
        vendor: {
          id: v.vendorId,
          businessName: v.vendorBusinessName,
          slug: v.vendorSlug,
          trustTier: v.vendorTrustTier,
          coverImage: v.vendorCoverImage,
        },
      })),
      payments,
    });
  } catch (error) {
    console.error('[admin/bookings/[id]] GET Error:', error);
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
      .from(schema.bookings)
      .where(eq(schema.bookings.id, id));

    if (!existing) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    const body = await request.json();
    const { status, adminNotes } = body;

    const updates: Partial<typeof schema.bookings.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (status !== undefined) {
      updates.status = status;
    }

    if (adminNotes !== undefined) {
      const currentMetadata = (existing.metadata as Record<string, unknown>) ?? {};
      const existingNotes = (currentMetadata.adminNotes as Array<unknown>) ?? [];
      updates.metadata = {
        ...currentMetadata,
        adminNotes: [
          ...existingNotes,
          {
            note: adminNotes,
            addedBy: user.id,
            addedAt: new Date().toISOString(),
          },
        ],
      };
    }

    const [updatedBooking] = await db
      .update(schema.bookings)
      .set(updates)
      .where(eq(schema.bookings.id, id))
      .returning();

    return NextResponse.json(updatedBooking);
  } catch (error) {
    console.error('[admin/bookings/[id]] PATCH Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
