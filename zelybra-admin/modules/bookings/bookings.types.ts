export interface AdminBookingVendor {
  id: string;
  serviceCategory: string;
  price: number;
  status: string;
  vendorNotes: string | null;
  vendor: {
    id: string | null;
    businessName: string | null;
    slug: string | null;
    trustTier: string | null;
    coverImage: string | null;
  };
}

export interface AdminBookingPayment {
  id: string;
  amount: number;
  type: string;
  status: string;
  createdAt: string;
}

export interface AdminBooking {
  id: string;
  eventType: string;
  eventDate: string;
  city: string;
  guestCount: number;
  totalAmount: number;
  tokenAmount: number;
  status: string;
  specialRequests: string | null;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
  packageId: string | null;
  user: { id: string; fullName: string | null; email: string | null; phone: string | null };
}

export interface AdminBookingDetail extends AdminBooking {
  metadata: Record<string, unknown>;
  tokenPercentage: number;
  vendors: AdminBookingVendor[];
  payments: AdminBookingPayment[];
}
