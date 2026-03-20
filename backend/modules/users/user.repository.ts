/**
 * User Repository — DB queries for users and favorites.
 */
import { db } from '@/db';
import { users, favorites } from '@/db/schema';
import { and, eq } from 'drizzle-orm';
import type { UpdateProfileInput } from '@/backend/validators/user.validator';

export async function findUserById(id: string) {
  return db.query.users.findFirst({ where: eq(users.id, id) });
}

export async function updateUser(id: string, data: UpdateProfileInput) {
  const [updated] = await db
    .update(users)
    .set({
      ...(data.full_name && { fullName: data.full_name }),
      ...(data.email && { email: data.email }),
      ...(data.city && { city: data.city }),
      ...(data.avatar_url && { avatarUrl: data.avatar_url }),
      updatedAt: new Date(),
    })
    .where(eq(users.id, id))
    .returning();
  return updated;
}

export async function getUserFavorites(userId: string) {
  return db.query.favorites.findMany({
    where: eq(favorites.userId, userId),
    with: {
      vendor: {
        columns: {
          id: true, businessName: true, slug: true, category: true,
          cities: true, coverImage: true, minPrice: true, trustTier: true,
        },
      },
    },
    orderBy: (f, { desc }) => [desc(f.createdAt)],
  });
}

export async function addFavorite(userId: string, vendorId: string) {
  await db.insert(favorites).values({ userId, vendorId }).onConflictDoNothing();
}

export async function removeFavorite(userId: string, vendorId: string) {
  await db.delete(favorites).where(and(eq(favorites.userId, userId), eq(favorites.vendorId, vendorId)));
}
