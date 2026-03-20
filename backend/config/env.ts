/**
 * Centralized environment variable access.
 * All process.env reads should go through this file.
 */

export const env = {
  // App
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  nodeEnv: process.env.NODE_ENV ?? 'development',

  // Database
  databaseUrl: process.env.DATABASE_URL!,

  // Auth
  betterAuthUrl: process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
  betterAuthSecret: process.env.BETTER_AUTH_SECRET!,

  // Google OAuth
  googleClientId: process.env.GOOGLE_CLIENT_ID!,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET!,

  // MSG91 OTP
  msg91AuthKey: process.env.MSG91_AUTH_KEY,
  msg91TemplateId: process.env.MSG91_TEMPLATE_ID,

  // Razorpay
  razorpayKeyId: process.env.RAZORPAY_KEY_ID!,
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET!,
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET,
  razorpayPublicKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,

  // Cloudflare R2
  r2AccountId: process.env.R2_ACCOUNT_ID,
  r2AccessKeyId: process.env.R2_ACCESS_KEY_ID,
  r2SecretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  r2BucketName: process.env.R2_BUCKET_NAME,
  r2PublicUrl: process.env.R2_PUBLIC_URL,

  // Meilisearch
  meilisearchHost: process.env.MEILISEARCH_HOST ?? '',
  meilisearchApiKey: process.env.MEILISEARCH_API_KEY ?? '',

  // Feature flags
  adminDevPreview: process.env.ADMIN_DEV_PREVIEW === 'true',
  vendorDevPreview: process.env.VENDOR_DEV_PREVIEW === 'true',
} as const;

export function isR2Configured(): boolean {
  return !!(env.r2AccountId && env.r2AccessKeyId && env.r2SecretAccessKey && env.r2BucketName);
}
