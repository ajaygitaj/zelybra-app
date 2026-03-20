export interface AdminPackage {
  id: string;
  name: string;
  slug: string;
  tier: 'essential' | 'premium' | 'grand';
  celebrationType: string;
  minGuests: number;
  maxGuests: number;
  basePrice: number;
  description?: string;
  isActive: boolean;
  vendorCount?: number;
}
