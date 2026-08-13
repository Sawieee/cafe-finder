export interface Cafe {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address?: string;
  rating?: number;
  reviewCount?: number;
  priceLevel?: number;
  isOpen?: boolean;
  photoRef?: string;
  distanceMeters?: number;
}

export interface CafeDetails extends Cafe {
  openingHours: string[] | null;
  phoneNumber: string | null;
  website: string | null;
  photos: string[];
}

export interface CafeFilters {
  radius: number;
  minRating: number;
  openNow: boolean;
  sort: 'distance' | 'rating' | 'reviews';
}
