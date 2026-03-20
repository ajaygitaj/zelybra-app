export type UserRole = 'user' | 'vendor' | 'admin';

export interface AdminUser {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  role: UserRole;
  city?: string;
  totalBookings: number;
  createdAt: string;
}
