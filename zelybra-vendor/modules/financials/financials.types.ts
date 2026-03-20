export interface FinancialSummary {
  totalEarned: number;
  pendingPayout: number;
  completedPayouts: number;
  tokenPaymentsReceived: number;
}

export interface PayoutRecord {
  id: string;
  bookingId: string;
  amount: number;
  status: 'pending' | 'processing' | 'paid';
  paidAt?: string;
  eventDate: string;
}
