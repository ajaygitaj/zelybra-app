export interface AnalyticsData {
  totalBookings: number;
  confirmedBookings: number;
  totalRevenue: number;
  avgRating: number;
  totalReviews: number;
  bookingsByMonth?: Array<{ month: string; count: number; revenue: number }>;
}
