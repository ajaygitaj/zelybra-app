'use client';

import { createAuthClient } from 'better-auth/react';
import { phoneNumberClient, emailOTPClient } from 'better-auth/client/plugins';

/**
 * Better Auth client.
 *
 * In production, auth endpoints (/api/auth/*, /api/vendor-auth/*, /api/admin-auth/*)
 * are proxied through Next.js rewrites (see next.config.ts) so they appear
 * same-domain to the browser — cookies work without SameSite=None.
 *
 * baseURL stays as the frontend origin so the proxy rewrites apply.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  plugins: [phoneNumberClient(), emailOTPClient()],
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  getSession,
} = authClient;
