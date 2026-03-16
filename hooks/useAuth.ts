'use client';

import { useMutation } from '@tanstack/react-query';
import { authClient, useSession, signOut } from '@/lib/auth-client';

export function useAuth() {
  const { data: session, isPending: isLoading } = useSession();
  const user = session?.user ?? null;

  return { user, session, isLoading, isAuthenticated: !!user };
}

// ─── Send OTP ─────────────────────────────────────────────────────────────────

export function useSendOtp() {
  return useMutation({
    mutationFn: async (phone: string) => {
      const result = await authClient.phoneNumber.sendOtp({
        phoneNumber: phone.startsWith('+') ? phone : `+91${phone}`,
      });
      if (result.error) throw new Error(result.error.message);
      return { phone };
    },
  });
}

// ─── Verify OTP ───────────────────────────────────────────────────────────────

export function useVerifyOtp() {
  return useMutation({
    mutationFn: async ({ phone, token }: { phone: string; token: string }) => {
      const result = await authClient.phoneNumber.verify({
        phoneNumber: phone.startsWith('+') ? phone : `+91${phone}`,
        code: token,
      });
      if (result.error) throw new Error(result.error.message);
      return result.data;
    },
  });
}

// ─── Sign out ─────────────────────────────────────────────────────────────────

export function useSignOut() {
  return useMutation({
    mutationFn: async () => {
      const result = await signOut();
      if (result.error) throw new Error(result.error.message);
    },
  });
}

// ─── Google OAuth ─────────────────────────────────────────────────────────────

export function useGoogleSignIn() {
  return useMutation({
    mutationFn: async () => {
      const result = await authClient.signIn.social({
        provider: 'google',
        callbackURL: '/',
      });
      if (result.error) throw new Error(result.error.message);
    },
  });
}
