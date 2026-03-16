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
    const [vendor] = await db
      .select({
        id: schema.vendorProfiles.id,
        businessName: schema.vendorProfiles.businessName,
        slug: schema.vendorProfiles.slug,
        category: schema.vendorProfiles.category,
        cities: schema.vendorProfiles.cities,
        description: schema.vendorProfiles.description,
        trustTier: schema.vendorProfiles.trustTier,
        verificationStatus: schema.vendorProfiles.verificationStatus,
        isFeatured: schema.vendorProfiles.isFeatured,
        featuredRank: schema.vendorProfiles.featuredRank,
        contactPhone: schema.vendorProfiles.contactPhone,
        contactEmail: schema.vendorProfiles.contactEmail,
        whatsappNumber: schema.vendorProfiles.whatsappNumber,
        socialLinks: schema.vendorProfiles.socialLinks,
        galleryImages: schema.vendorProfiles.galleryImages,
        coverImage: schema.vendorProfiles.coverImage,
        minPrice: schema.vendorProfiles.minPrice,
        maxPrice: schema.vendorProfiles.maxPrice,
        metadata: schema.vendorProfiles.metadata,
        createdAt: schema.vendorProfiles.createdAt,
        updatedAt: schema.vendorProfiles.updatedAt,
        userId: schema.vendorProfiles.userId,
        userFullName: schema.users.fullName,
        userEmail: schema.users.email,
        userPhone: schema.users.phone,
        userRole: schema.users.role,
      })
      .from(schema.vendorProfiles)
      .leftJoin(schema.users, eq(schema.vendorProfiles.userId, schema.users.id))
      .where(eq(schema.vendorProfiles.id, id));

    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found' }, { status: 404 });
    }

    return NextResponse.json({
      ...vendor,
      user: {
        id: vendor.userId,
        fullName: vendor.userFullName,
        email: vendor.userEmail,
        phone: vendor.userPhone,
        role: vendor.userRole,
      },
    });
  } catch (error) {
    console.error('[admin/vendors/[id]] GET Error:', error);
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
    const body = await request.json();
    const { verificationStatus, trustTier, isFeatured, featuredRank, rejectionReason } = body;

    // Fetch current vendor
    const [currentVendor] = await db
      .select()
      .from(schema.vendorProfiles)
      .where(eq(schema.vendorProfiles.id, id));

    if (!currentVendor) {
      return NextResponse.json({ error: 'Vendor not found' }, { status: 404 });
    }

    const updates: Partial<typeof schema.vendorProfiles.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (verificationStatus !== undefined) {
      updates.verificationStatus = verificationStatus;

      // When approving, upgrade trustTier from 'new' to 'verified'
      if (verificationStatus === 'approved' && currentVendor.trustTier === 'new') {
        updates.trustTier = 'verified';
      }
    }

    if (trustTier !== undefined) {
      updates.trustTier = trustTier;
    }

    if (isFeatured !== undefined) {
      updates.isFeatured = isFeatured;
    }

    if (featuredRank !== undefined) {
      updates.featuredRank = featuredRank;
    }

    // Store rejection reason in metadata
    if (rejectionReason !== undefined) {
      const currentMetadata = (currentVendor.metadata as Record<string, unknown>) ?? {};
      updates.metadata = {
        ...currentMetadata,
        rejectionReason,
        rejectedAt: new Date().toISOString(),
        rejectedBy: user.id,
      };
    }

    const [updatedVendor] = await db
      .update(schema.vendorProfiles)
      .set(updates)
      .where(eq(schema.vendorProfiles.id, id))
      .returning();

    return NextResponse.json(updatedVendor);
  } catch (error) {
    console.error('[admin/vendors/[id]] PATCH Error:', error);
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
    const [currentVendor] = await db
      .select()
      .from(schema.vendorProfiles)
      .where(eq(schema.vendorProfiles.id, id));

    if (!currentVendor) {
      return NextResponse.json({ error: 'Vendor not found' }, { status: 404 });
    }

    const currentMetadata = (currentVendor.metadata as Record<string, unknown>) ?? {};

    // Soft-reject: set verificationStatus to 'rejected'
    const [updatedVendor] = await db
      .update(schema.vendorProfiles)
      .set({
        verificationStatus: 'rejected',
        updatedAt: new Date(),
        metadata: {
          ...currentMetadata,
          softRejectedAt: new Date().toISOString(),
          softRejectedBy: user.id,
        },
      })
      .where(eq(schema.vendorProfiles.id, id))
      .returning();

    return NextResponse.json({ success: true, vendor: updatedVendor });
  } catch (error) {
    console.error('[admin/vendors/[id]] DELETE Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
