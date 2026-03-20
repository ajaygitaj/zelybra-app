import { BookingController } from '@/backend/modules/bookings/booking.controller';
export const dynamic = 'force-dynamic';
export const GET = BookingController.getById;
export const PATCH = BookingController.updateById;
