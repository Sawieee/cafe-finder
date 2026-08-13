import axios from 'axios';
import { env } from '../config/env';
import { searchCache, detailsCache, TtlCache } from './cache';

const BASE = 'https://maps.googleapis.com/maps/api';

export interface NormalizedCafe {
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

function normalizeCafe(place: any): NormalizedCafe {
  return {
    id: place.place_id,
    name: place.name,
    latitude: place.geometry?.location?.lat,
    longitude: place.geometry?.location?.lng,
    address: place.vicinity ?? place.formatted_address,
    rating: place.rating,
    reviewCount: place.user_ratings_total,
    priceLevel: typeof place.price_level === 'number' ? place.price_level : undefined,
    isOpen: place.opening_hours?.open_now,
    photoRef: place.photos?.[0]?.photo_reference,
  };
}

async function callGoogle<T>(path: string, params: Record<string, string | number | undefined>) {
  const { data } = await axios.get<T>(`${BASE}${path}`, {
    params: { ...params, key: env.googleMapsServerKey },
    timeout: 8000,
  });
  return data as any;
}

export async function nearbySearch(lat: number, lng: number, radius: number) {
  const cacheKey = TtlCache.keyFrom(['nearby', lat.toFixed(4), lng.toFixed(4), radius]);
  const cached = searchCache.get(cacheKey) as NormalizedCafe[] | undefined;
  if (cached) return cached;

  const data = await callGoogle('/place/nearbysearch/json', {
    location: `${lat},${lng}`,
    radius,
    type: 'cafe',
    keyword: 'coffee',
  });

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new GooglePlacesError(data.status, data.error_message);
  }

  const results: NormalizedCafe[] = (data.results ?? []).map(normalizeCafe);
  searchCache.set(cacheKey, results);
  return results;
}

export async function textSearch(query: string, lat?: number, lng?: number) {
  const cacheKey = TtlCache.keyFrom(['text', query, lat?.toFixed(3), lng?.toFixed(3)]);
  const cached = searchCache.get(cacheKey) as NormalizedCafe[] | undefined;
  if (cached) return cached;

  const params: Record<string, string | number | undefined> = { query: `coffee ${query}` };
  if (lat != null && lng != null) {
    params.location = `${lat},${lng}`;
    params.radius = 20000;
  }

  const data = await callGoogle('/place/textsearch/json', params);
  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new GooglePlacesError(data.status, data.error_message);
  }

  const results: NormalizedCafe[] = (data.results ?? []).map(normalizeCafe);
  searchCache.set(cacheKey, results);
  return results;
}

export async function placeDetails(placeId: string) {
  const cached = detailsCache.get(placeId);
  if (cached) return cached;

  const data = await callGoogle('/place/details/json', {
    place_id: placeId,
    fields:
      'name,formatted_address,geometry,rating,user_ratings_total,price_level,opening_hours,formatted_phone_number,website,photo',
  });

  if (data.status !== 'OK') {
    throw new GooglePlacesError(data.status, data.error_message);
  }

  const p = data.result;
  const details = {
    ...normalizeCafe(p),
    address: p.formatted_address,
    openingHours: p.opening_hours?.weekday_text ?? null,
    phoneNumber: p.formatted_phone_number ?? null,
    website: p.website ?? null,
    photos: (p.photos ?? []).slice(0, 6).map((ph: any) => ph.photo_reference),
  };
  detailsCache.set(placeId, details);
  return details;
}

export async function directionsSummary(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
) {
  const data = await callGoogle('/directions/json', {
    origin: `${originLat},${originLng}`,
    destination: `${destLat},${destLng}`,
    mode: 'driving',
  });

  if (data.status !== 'OK') {
    throw new GooglePlacesError(data.status, data.error_message);
  }

  const leg = data.routes?.[0]?.legs?.[0];
  return {
    distanceText: leg?.distance?.text ?? null,
    distanceMeters: leg?.distance?.value ?? null,
    durationText: leg?.duration?.text ?? null,
    durationSeconds: leg?.duration?.value ?? null,
    // Deep link is what the frontend actually navigates to; we don't render our own
    // turn-by-turn UI (spec §12 — opening Google Maps is acceptable for v1).
    mapsUrl: `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}`,
  };
}

export class GooglePlacesError extends Error {
  constructor(public status: string, public detail?: string) {
    super(`Google Places API error: ${status}${detail ? ` — ${detail}` : ''}`);
    this.name = 'GooglePlacesError';
  }
}
