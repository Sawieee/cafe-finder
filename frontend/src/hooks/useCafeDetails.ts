import { useCallback, useState } from 'react';
import { CafeDetails } from '../types/cafe';
import { fetchCafeDetails } from '../services/api';

export function useCafeDetails() {
  const [details, setDetails] = useState<CafeDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (placeId: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCafeDetails(placeId);
      setDetails(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load details for this cafe.');
    } finally {
      setLoading(false);
    }
  }, []);

  return { details, loading, error, load, clear: () => setDetails(null) };
}
