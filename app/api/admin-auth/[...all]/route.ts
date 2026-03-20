import { adminAuth } from '@/backend/config/admin-auth.config';
import { toNextJsHandler } from 'better-auth/next-js';

export const { POST, GET } = toNextJsHandler(adminAuth);
