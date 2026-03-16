import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq, asc } from 'drizzle-orm';
import { PREVIEW_FEATURED } from '@/lib/admin-preview-data';

export const dynamic = 'force-dynamic';

async function requireAdmin(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user || session.user.role !== 'admin') return null;
  return session.user;
}

export async function GET(request: NextRequest) {
  if (process.env.ADMIN_DEV_PREVIEW === 'true') {
    return NextResponse.json(PREVIEW_FEATURED);
  }

  const user = await requireAdmin(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const featuredVendors = await db
      .select({
        id: schema.vendorProfiles.id,
        businessName: schema.vendorProfiles.businessName,
        slug: schema.vendorProfiles.slug,
        category: schema.vendorProfiles.category,
        cities: schema.vendorProfiles.cities,
        trustTier: schema.vendorProfiles.trustTier,
        verificationStatus: schema.vendorProfiles.verificationStatus,
        isFeatured: schema.vendorProfiles.isFeatured,
        featuredRank: schema.vendorProfiles.featuredRank,
        coverImage: schema.vendorProfiles.coverImage,
        minPrice: schema.vendorProfiles.minPrice,
        maxPrice: schema.vendorProfiles.maxPrice,
        createdAt: schema.vendorProfiles.createdAt,
        userFullName: schema.users.fullName,
        userEmail: schema.users.email,
      })
      .from(schema.vendorProfiles)
      .leftJoin(schema.users, eq(schema.vendorProfiles.userId, schema.users.id))
      .where(eq(schema.vendorProfiles.isFeatured, true))
      .orderBy(asc(schema.vendorProfiles.featuredRank));

    return NextResponse.json({
      vendors: featuredVendors.map((v) => ({
        ...v,
        user: {
          fullName: v.userFullName,
          email: v.userEmail,
        },
      })),
    });
  } catch (error) {
    console.error('[admin/featured] GET Error:', error);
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
    const { updates } = body as {
      updates: Array<{ id: string; featuredRank: number; isFeatured: boolean }>;
    };

    if (!Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json({ error: 'updates array is required' }, { status: 400 });
    }

    const results = await Promise.all(
      updates.map(async ({ id, featuredRank, isFeatured }) => {
        const [updated] = await db
          .update(schema.vendorProfiles)
          .set({
            isFeatured,
            featuredRank,
            updatedAt: new Date(),
          })
          .where(eq(schema.vendorProfiles.id, id))
          .returning();
        return updated;
      })
    );

    return NextResponse.json({ success: true, updated: results });
  } catch (error) {
    console.error('[admin/featured] PATCH Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
