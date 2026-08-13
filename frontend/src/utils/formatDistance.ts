/**
 * Formats a distance in meters into a short, friendly label.
 * < 1000m: rounded to the nearest 10m, e.g. "350 m"
 * >= 1000m: one decimal place, trailing ".0" dropped, e.g. "1.2 km", "5 km"
 */
export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '—';

  if (meters < 1000) {
    const rounded = Math.round(meters / 10) * 10;
    return `${rounded} m`;
  }

  const km = meters / 1000;
  const rounded = Math.round(km * 10) / 10;
  const label = Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1);
  return `${label} km`;
}
