import { CalendarController } from '@/backend/modules/calendar/calendar.controller';
import { requireVendorPortalAuth } from '@/backend/middlewares/auth.middleware';
export const dynamic = 'force-dynamic';
export const GET = requireVendorPortalAuth(CalendarController.getForVendor);
export const POST = requireVendorPortalAuth(CalendarController.setForVendor);
