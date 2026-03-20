export interface VendorService {
  id: string;
  name: string;
  category: string;
  description?: string;
  basePrice: number;
  city: string;
  imageUrl?: string;
  imageUrls?: string[];
  isActive: boolean;
  createdAt: string;
}
