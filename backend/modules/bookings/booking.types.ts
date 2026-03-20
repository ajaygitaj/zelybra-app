/** Booking module TypeScript types */

export type BookingStatus =
  | 'draft'
  | 'vendor_selection'
  | 'pending_payment'
  | 'token_paid'
  | 'confirmed'
  | 'event_day'
  | 'completed'
  | 'cancelled'
  | 'disputed';
