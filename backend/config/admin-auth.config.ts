import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '@/db';
import * as schema from '@/db/schema';

/**
 * Separate Better Auth instance for the admin portal.
 * Uses cookiePrefix 'zelybra-admin' so the session cookie
 * (zelybra-admin.session_token) is independent from both
 * the customer app (better-auth.session_token) and the
 * vendor portal (zelybra-vendor.session_token).
 */
export const adminAuth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verifications,
    },
  }),

  advanced: {
    database: {
      generateId: () => crypto.randomUUID(),
    },
    cookiePrefix: 'zelybra-admin',
  },

  baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
  basePath: '/api/admin-auth',
  secret: process.env.BETTER_AUTH_SECRET!,

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },

  user: {
    fields: {
      name: 'fullName',
      emailVerified: 'emailVerified',
      image: 'avatarUrl',
    },
    additionalFields: {
      phone: { type: 'string', required: false, fieldName: 'phone' },
      city: { type: 'string', required: false, fieldName: 'city' },
      role: { type: 'string', defaultValue: 'user', fieldName: 'role' },
    },
  },
});
