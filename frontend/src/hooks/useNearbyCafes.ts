import { useCallback, useEffect, useRef, useState } from 'react';
import { Cafe } from '../types/cafe';
import { fetchNearbyCafes, searchCafes } from '../services/api';
import { distanceMeters, hasMovedBeyond } from '../utils/distance';

const RESEARCH_THRESHOLD_METERS = 350;

interface Origin {
  latitude: number;
  longitude: number;
}

export function useNearbyCafes(radius: number) {
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastOriginRef = useRef<Origin | null>(null);

  const withDistances = useCallback((results: Cafe[], origin: Origin) => {
    return results.map((c) => ({
      ...c,
      distanceMeters: distanceMeters(origin, { latitude: c.latitude, longitude: c.longitude }),
    }));
  }, []);

  const search = useCallback(
    async (origin: Origin) => {
      lastOriginRef.current = origin;
      setLoading(true);
      setError(null);
      try {
        const results = await fetchNearbyCafes(origin.latitude, origin.longitude, radius);
        setCafes(withDistances(results, origin));
      } catch (err) {
        setError(err instanceof Error ? err.message : "We couldn't load cafes right now.");
      } finally {
        setLoading(false);
      }
    },
    [radius, withDistances]
  );

  const searchByText = useCallback(
    async (query: string, bias?: Origin) => {
      setLoading(true);
      setError(null);
      try {
        const results = await searchCafes(query, bias?.latitude, bias?.longitude);
        const origin = bias ?? (results[0] ? { latitude: results[0].latitude, longitude: results[0].longitude } : null);
        setCafes(origin ? withDistances(results, origin) : results);
        if (origin) lastOriginRef.current = origin;
        return origin;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No cafes found for that search.');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [withDistances]
  );

  /** Called on every location tick; only re-fetches once movement clears the threshold. */
  const onLocationUpdate = useCallback(
    (origin: Origin) => {
      if (!lastOriginRef.current || hasMovedBeyond(lastOriginRef.current, origin, RESEARCH_THRESHOLD_METERS)) {
        search(origin);
      } else {
        setCafes((prev) => withDistances(prev, origin));
      }
    },
    [search, withDistances]
  );

  useEffect(() => {
    if (lastOriginRef.current) search(lastOriginRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [radius]);

  return { cafes, loading, error, search, searchByText, onLocationUpdate };
}
