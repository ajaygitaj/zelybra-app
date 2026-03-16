import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq, desc, count, ilike, and, sql } from 'drizzle-orm';
import { PREVIEW_VENDORS } from '@/lib/admin-preview-data';

export const dynamic = 'force-dynamic';

async function requireAdmin(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user || session.user.role !== 'admin') return null;
  return session.user;
}

export async function GET(request: NextRequest) {
  if (process.env.ADMIN_DEV_PREVIEW === 'true') {
    return NextResponse.json(PREVIEW_VENDORS);
  }

  const user = await requireAdmin(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as
      | 'pending'
      | 'approved'
      | 'rejected'
      | 'under_review'
      | null;
    const search = searchParams.get('search') ?? '';
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '20')));
    const offset = (page - 1) * limit;

    const conditions = [];

    if (status) {
      conditions.push(eq(schema.vendorProfiles.verificationStatus, status));
    }

    if (search) {
      conditions.push(
        sql`(${schema.vendorProfiles.businessName} ILIKE ${`%${search}%`} OR ${schema.users.fullName} ILIKE ${`%${search}%`} OR ${schema.users.email} ILIKE ${`%${search}%`})`
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(schema.vendorProfiles)
      .leftJoin(schema.users, eq(schema.vendorProfiles.userId, schema.users.id))
      .where(whereClause);

    const total = totalResult?.count ?? 0;

    const vendors = await db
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
        minPrice: schema.vendorProfiles.minPrice,
        maxPrice: schema.vendorProfiles.maxPrice,
        coverImage: schema.vendorProfiles.coverImage,
        createdAt: schema.vendorProfiles.createdAt,
        userId: schema.vendorProfiles.userId,
        userFullName: schema.users.fullName,
        userEmail: schema.users.email,
        userPhone: schema.users.phone,
      })
      .from(schema.vendorProfiles)
      .leftJoin(schema.users, eq(schema.vendorProfiles.userId, schema.users.id))
      .where(whereClause)
      .orderBy(desc(schema.vendorProfiles.createdAt))
      .limit(limit)
      .offset(offset);

    const formattedVendors = vendors.map((v) => ({
      id: v.id,
      businessName: v.businessName,
      slug: v.slug,
      category: v.category,
      cities: v.cities,
      trustTier: v.trustTier,
      verificationStatus: v.verificationStatus,
      isFeatured: v.isFeatured,
      featuredRank: v.featuredRank,
      minPrice: v.minPrice,
      maxPrice: v.maxPrice,
      coverImage: v.coverImage,
      createdAt: v.createdAt,
      user: {
        fullName: v.userFullName,
        email: v.userEmail,
        phone: v.userPhone,
      },
    }));

    return NextResponse.json({
      vendors: formattedVendors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[admin/vendors] GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
