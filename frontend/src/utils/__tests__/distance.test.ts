import { describe, it, expect } from 'vitest';
import { distanceMeters, hasMovedBeyond } from '../distance';
import { formatDistance } from '../formatDistance';
import { filterAndSortCafes } from '../filterCafes';
import { Cafe } from '../../types/cafe';

describe('distanceMeters', () => {
  it('returns 0 for identical points', () => {
    const p = { latitude: 15.145, longitude: 120.593 };
    expect(distanceMeters(p, p)).toBeCloseTo(0, 3);
  });

  it('matches a known distance (~157 km, SF to Sacramento, roughly)', () => {
    const sf = { latitude: 37.7749, longitude: -122.4194 };
    const sac = { latitude: 38.5816, longitude: -121.4944 };
    const d = distanceMeters(sf, sac);
    expect(d).toBeGreaterThan(120_000);
    expect(d).toBeLessThan(150_000);
  });
});

describe('hasMovedBeyond', () => {
  it('is false for small movement under the threshold', () => {
    const a = { latitude: 15.145, longitude: 120.593 };
    const b = { latitude: 15.1451, longitude: 120.593 }; // ~11m north
    expect(hasMovedBeyond(a, b, 100)).toBe(false);
  });

  it('is true once movement exceeds the threshold', () => {
    const a = { latitude: 15.145, longitude: 120.593 };
    const b = { latitude: 15.15, longitude: 120.593 }; // ~555m north
    expect(hasMovedBeyond(a, b, 100)).toBe(true);
  });
});

describe('formatDistance', () => {
  it('formats sub-kilometer distances rounded to the nearest 10m', () => {
    expect(formatDistance(347)).toBe('350 m');
    expect(formatDistance(4)).toBe('0 m');
  });

  it('formats kilometer distances with at most one decimal', () => {
    expect(formatDistance(1200)).toBe('1.2 km');
    expect(formatDistance(4800)).toBe('4.8 km');
    expect(formatDistance(5000)).toBe('5 km');
  });

  it('returns a placeholder for invalid input', () => {
    expect(formatDistance(NaN)).toBe('—');
    expect(formatDistance(-5)).toBe('—');
  });
});

describe('filterAndSortCafes', () => {
  const cafes: Cafe[] = [
    { id: '1', name: 'A', latitude: 0, longitude: 0, rating: 4.8, reviewCount: 10, isOpen: true, distanceMeters: 500 },
    { id: '2', name: 'B', latitude: 0, longitude: 0, rating: 4.2, reviewCount: 200, isOpen: false, distanceMeters: 200 },
    { id: '3', name: 'C', latitude: 0, longitude: 0, rating: 3.9, reviewCount: 5, isOpen: true, distanceMeters: 900 },
  ];

  it('filters by minimum rating', () => {
    const result = filterAndSortCafes(cafes, { radius: 1000, minRating: 4, openNow: false, sort: 'distance' });
    expect(result.map((c) => c.id)).toEqual(['2', '1']);
  });

  it('filters by open-now', () => {
    const result = filterAndSortCafes(cafes, { radius: 1000, minRating: 0, openNow: true, sort: 'distance' });
    expect(result.map((c) => c.id)).toEqual(['1', '3']);
  });

  it('sorts by rating descending', () => {
    const result = filterAndSortCafes(cafes, { radius: 1000, minRating: 0, openNow: false, sort: 'rating' });
    expect(result.map((c) => c.id)).toEqual(['1', '2', '3']);
  });

  it('sorts by review count descending', () => {
    const result = filterAndSortCafes(cafes, { radius: 1000, minRating: 0, openNow: false, sort: 'reviews' });
    expect(result.map((c) => c.id)).toEqual(['2', '1', '3']);
  });

  it('defaults to nearest-first', () => {
    const result = filterAndSortCafes(cafes, { radius: 1000, minRating: 0, openNow: false, sort: 'distance' });
    expect(result.map((c) => c.id)).toEqual(['2', '1', '3']);
  });
});
