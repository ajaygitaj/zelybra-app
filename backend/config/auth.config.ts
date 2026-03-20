/**
 * Better Auth configuration
 * Migrated from lib/auth.ts
 *
 * IMPORTANT: ID generator must be at advanced.database.generateId (not advanced.generateId)
 * to avoid PostgreSQL uuid column type rejections.
 */
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { phoneNumber, emailOTP } from 'better-auth/plugins';
import { db } from '@/db';
import * as schema from '@/db/schema';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verifications,
    },
  }),

  // Use crypto.randomUUID() so IDs match our uuid column type
  // Note: must be at advanced.database.generateId (not advanced.generateId)
  advanced: {
    database: {
      generateId: () => crypto.randomUUID(),
    },
  },

  baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
  secret: process.env.BETTER_AUTH_SECRET!,

  // Email + Password (for admin accounts)
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },

  // Phone OTP via MSG91
  plugins: [
    phoneNumber({
      sendOTP: async ({ phoneNumber: phone, code }) => {
        const authKey = process.env.MSG91_AUTH_KEY;
        const templateId = process.env.MSG91_TEMPLATE_ID;

        if (!authKey || !templateId) {
          console.log(`[DEV] OTP for ${phone}: ${code}`);
          return;
        }

        const mobile = phone.replace(/^\+/, '');
        const response = await fetch('https://control.msg91.com/api/v5/otp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            authkey: authKey,
          },
          body: JSON.stringify({ template_id: templateId, mobile, otp: code }),
        });

        if (!response.ok) {
          const body = await response.text();
          console.error('[MSG91] Failed to send OTP:', body);
          throw new Error('Failed to send OTP via MSG91');
        }
      },

      verifyOTP: async ({ phoneNumber: phone, code }) => {
        const authKey = process.env.MSG91_AUTH_KEY;

        if (!authKey) {
          return /^\d{6}$/.test(code);
        }

        const mobile = phone.replace(/^\+/, '');
        const response = await fetch(
          `https://control.msg91.com/api/v5/otp/verify?mobile=${mobile}&otp=${code}`,
          { method: 'GET', headers: { authkey: authKey } },
        );

        if (!response.ok) return false;
        const data = (await response.json()) as { type?: string };
        return data.type === 'success';
      },

      // Auto-create a user record on first-time phone verification
      signUpOnVerification: {
        getTempEmail: (phone: string) =>
          `phone_${phone.replace(/\+/g, '')}@temp.zelybra.local`,
        getTempName: (phone: string) => phone,
      },
    }),

    // Email OTP (passwordless email sign-in)
    emailOTP({
      sendVerificationOTP: async ({ email, otp, type }) => {
        // Dev mode: log to console (no email provider needed)
        console.log(`[DEV] Email OTP for ${email} (${type}): ${otp}`);
        // TODO: replace with real email provider (Resend, Nodemailer, etc.) in production
      },
    }),
  ],

  // Social login: Google
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  // Session config
  session: {
    expiresIn: 60 * 60 * 24 * 7,  // 7 days
    updateAge: 60 * 60 * 24,       // Refresh every 24 h
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,              // Cache for 5 min to reduce DB reads
    },
  },

  // Expose extra user fields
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

export type Session = typeof auth.$Infer.Session;
export type AuthUser = typeof auth.$Infer.Session.user;
