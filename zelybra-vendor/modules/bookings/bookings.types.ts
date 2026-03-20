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

export interface VendorBooking {
  id: string;
  eventType: string;
  eventDate: string;
  city: string;
  guestCount: number;
  totalAmount: number;
  status: BookingStatus;
  userName: string;
  userPhone?: string;
  specialRequests?: string;
  createdAt: string;
}
