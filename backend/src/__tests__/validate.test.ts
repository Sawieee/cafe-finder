import { describe, it, expect } from 'vitest';
import { nearbyQuerySchema, searchQuerySchema, directionsQuerySchema } from '../utils/validate';

describe('nearbyQuerySchema', () => {
  it('parses valid coordinates and applies default radius', () => {
    const result = nearbyQuerySchema.parse({ lat: '15.14', lng: '120.59' });
    expect(result).toEqual({ lat: 15.14, lng: 120.59, radius: 2000 });
  });

  it('rejects out-of-range latitude', () => {
    expect(() => nearbyQuerySchema.parse({ lat: '999', lng: '120.59' })).toThrow();
  });

  it('rejects radius above the allowed maximum', () => {
    expect(() => nearbyQuerySchema.parse({ lat: '15.14', lng: '120.59', radius: '999999' })).toThrow();
  });
});

describe('searchQuerySchema', () => {
  it('requires a non-empty query', () => {
    expect(() => searchQuerySchema.parse({ query: '' })).toThrow();
  });

  it('allows an optional location bias', () => {
    const result = searchQuerySchema.parse({ query: 'Angeles City', lat: '15.1', lng: '120.6' });
    expect(result.query).toBe('Angeles City');
    expect(result.lat).toBeCloseTo(15.1);
  });
});

describe('directionsQuerySchema', () => {
  it('requires all four coordinates', () => {
    expect(() =>
      directionsQuerySchema.parse({ originLat: '15.1', originLng: '120.6', destLat: '15.2' })
    ).toThrow();
  });
});
