import { BookingController } from '@/backend/modules/bookings/booking.controller';
export const dynamic = 'force-dynamic';
export const GET = BookingController.list;
export const POST = BookingController.create;
