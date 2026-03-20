export interface AdminAnalytics {
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  gmv: number;
  totalVendors: number;
  pendingVendors: number;
  approvedVendors: number;
  totalUsers: number;
  conversionFunnel: Record<string, number>;
  recentBookings: Array<{
    id: string;
    eventType: string;
    eventDate: string;
    city: string;
    status: string;
    totalAmount: number;
    createdAt: string;
    userName: string | null;
  }>;
  monthlyGmv: Array<{ month: string; gmv: number }>;
}
