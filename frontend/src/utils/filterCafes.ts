import { Cafe, CafeFilters } from '../types/cafe';

export function filterAndSortCafes(cafes: Cafe[], filters: CafeFilters): Cafe[] {
  const filtered = cafes.filter((cafe) => {
    if ((cafe.rating ?? 0) < filters.minRating) return false;
    if (filters.openNow && cafe.isOpen !== true) return false;
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case 'rating':
        return (b.rating ?? 0) - (a.rating ?? 0);
      case 'reviews':
        return (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
      case 'distance':
      default:
        return (a.distanceMeters ?? Infinity) - (b.distanceMeters ?? Infinity);
    }
  });
}
