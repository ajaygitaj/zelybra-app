export interface VendorStats {
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  totalRevenue: number;
  pendingPayouts: number;
  avgRating: number;
  totalReviews: number;
}

export interface RecentBooking {
  id: string;
  eventType: string;
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  status: string;
  userName: string;
}
