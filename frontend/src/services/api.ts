import { Cafe, CafeDetails } from '../types/cafe';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function request<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.error ?? 'Request failed', res.status);
  }
  return res.json();
}

export async function fetchNearbyCafes(lat: number, lng: number, radius: number): Promise<Cafe[]> {
  const data = await request<{ cafes: RawCafe[] }>(
    `/api/cafes/nearby?lat=${lat}&lng=${lng}&radius=${radius}`
  );
  return data.cafes.map(toCafe);
}

export async function searchCafes(query: string, lat?: number, lng?: number): Promise<Cafe[]> {
  const params = new URLSearchParams({ query });
  if (lat != null && lng != null) {
    params.set('lat', String(lat));
    params.set('lng', String(lng));
  }
  const data = await request<{ cafes: RawCafe[] }>(`/api/cafes/search?${params.toString()}`);
  return data.cafes.map(toCafe);
}

export async function fetchCafeDetails(placeId: string): Promise<CafeDetails> {
  const data = await request<{ cafe: RawCafeDetails }>(`/api/cafes/${placeId}`);
  return { ...toCafe(data.cafe), openingHours: data.cafe.openingHours, phoneNumber: data.cafe.phoneNumber, website: data.cafe.website, photos: data.cafe.photos };
}

export function photoUrl(photoRef: string, maxWidth = 400): string {
  return `${API_BASE}/api/photo?ref=${encodeURIComponent(photoRef)}&maxWidth=${maxWidth}`;
}

export async function fetchDirections(origin: { latitude: number; longitude: number }, dest: { latitude: number; longitude: number }) {
  return request<{ distanceText: string | null; durationText: string | null; mapsUrl: string }>(
    `/api/directions?originLat=${origin.latitude}&originLng=${origin.longitude}&destLat=${dest.latitude}&destLng=${dest.longitude}`
  );
}

interface RawCafe {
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
}
interface RawCafeDetails extends RawCafe {
  openingHours: string[] | null;
  phoneNumber: string | null;
  website: string | null;
  photos: string[];
}

function toCafe(raw: RawCafe): Cafe {
  return { ...raw };
}
