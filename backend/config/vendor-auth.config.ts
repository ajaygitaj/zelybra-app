import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '@/db';
import * as schema from '@/db/schema';

/**
 * Separate Better Auth instance for vendor/admin portal.
 * Uses cookiePrefix 'zelybra-vendor' so the session cookie
 * (zelybra-vendor.session_token) is independent from the
 * customer app cookie (better-auth.session_token).
 * Both can coexist in the same browser without conflict.
 */
export const vendorAuth = betterAuth({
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
    cookiePrefix: 'zelybra-vendor',
  },

  baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
  basePath: '/api/vendor-auth',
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
