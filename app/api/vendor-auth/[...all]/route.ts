import { vendorAuth } from '@/backend/config/vendor-auth.config';
import { toNextJsHandler } from 'better-auth/next-js';

export const { POST, GET } = toNextJsHandler(vendorAuth);
