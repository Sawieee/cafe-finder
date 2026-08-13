import { z } from 'zod';

const lat = z.coerce.number().min(-90).max(90);
const lng = z.coerce.number().min(-180).max(180);

export const nearbyQuerySchema = z.object({
  lat,
  lng,
  radius: z.coerce.number().min(100).max(50000).default(2000),
});

export const searchQuerySchema = z.object({
  query: z.string().min(1).max(200),
  lat: lat.optional(),
  lng: lng.optional(),
});

export const placeIdParamSchema = z.object({
  placeId: z.string().min(5).max(300),
});

export const directionsQuerySchema = z.object({
  originLat: lat,
  originLng: lng,
  destLat: lat,
  destLng: lng,
});
