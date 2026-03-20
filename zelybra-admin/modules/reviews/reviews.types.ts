export interface AdminReview {
  id: string;
  vendorId: string;
  vendorName: string;
  userId: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  createdAt: string;
}
