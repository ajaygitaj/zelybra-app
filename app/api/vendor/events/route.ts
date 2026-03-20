import { EventsController } from '@/backend/modules/events/events.controller';

export const dynamic = 'force-dynamic';

export const GET = EventsController.listVendorEvents;
export const POST = EventsController.createEvent;
