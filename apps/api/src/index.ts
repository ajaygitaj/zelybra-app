import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

import { auth } from '@/backend/config/auth.config';
import { vendorAuth } from '@/backend/config/vendor-auth.config';
import { adminAuth } from '@/backend/config/admin-auth.config';

import { vendorRoutes } from './routes/vendors';
import { packageRoutes } from './routes/packages';
import { bookingRoutes } from './routes/bookings';
import { paymentRoutes } from './routes/payments';
import { userRoutes } from './routes/users';
import { adminRoutes } from './routes/admin';
import { vendorPortalRoutes } from './routes/vendor-portal';
import { webhookRoutes } from './routes/webhooks';
import { uploadRoutes } from './routes/upload';
import { searchRoutes } from './routes/search';
import { eventRoutes } from './routes/events';
import { reviewRoutes } from './routes/reviews';

const app = new Hono();

// ── Middleware ────────────────────────────────────────────────────────────────

app.use('*', logger());

const allowedOrigins = [
  process.env.FRONTEND_URL ?? 'http://localhost:3000',
  process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
].filter(Boolean);

// Webhooks must NOT have CORS — mount them before the CORS middleware
app.route('/api/webhooks', webhookRoutes);

app.use('*', cors({
  origin: allowedOrigins,
  credentials: true,
  allowHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  exposeHeaders: ['Set-Cookie'],
  maxAge: 86400,
}));

// ── Health check ──────────────────────────────────────────────────────────────

app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }));

// ── Better Auth handlers ──────────────────────────────────────────────────────
// Customer auth — handles /api/auth/*
app.on(['POST', 'GET'], '/api/auth/**', (c) => auth.handler(c.req.raw));

// Vendor auth — handles /api/vendor-auth/*
app.on(['POST', 'GET'], '/api/vendor-auth/**', (c) => vendorAuth.handler(c.req.raw));

// Admin auth — handles /api/admin-auth/*
app.on(['POST', 'GET'], '/api/admin-auth/**', (c) => adminAuth.handler(c.req.raw));

// ── Public API routes ─────────────────────────────────────────────────────────
app.route('/api/vendors', vendorRoutes);
app.route('/api/packages', packageRoutes);
app.route('/api/search', searchRoutes);
app.route('/api/events', eventRoutes);
app.route('/api/reviews', reviewRoutes);

// ── Authenticated user routes ─────────────────────────────────────────────────
app.route('/api/bookings', bookingRoutes);
app.route('/api/payments', paymentRoutes);
app.route('/api/user', userRoutes);
app.route('/api/upload', uploadRoutes);

// ── Vendor portal routes ──────────────────────────────────────────────────────
app.route('/api/vendor', vendorPortalRoutes);

// ── Admin routes ──────────────────────────────────────────────────────────────
app.route('/api/admin', adminRoutes);

// ── Start server ──────────────────────────────────────────────────────────────
const port = parseInt(process.env.PORT ?? '8080', 10);

console.log(`Zelybra API starting on port ${port} (${process.env.NODE_ENV ?? 'development'})`);

serve({ fetch: app.fetch, port });
