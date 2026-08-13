/**
 * Minimal in-memory TTL cache. Good enough for a single-process MVP to avoid
 * re-hitting Google for identical requests within a short window (cost control,
 * see spec §19). Swap for Redis if you scale to multiple instances.
 */
type Entry<T> = { value: T; expiresAt: number };

export class TtlCache<T> {
  private store = new Map<string, Entry<T>>();

  constructor(private ttlMs: number) {}

  get(key: string): T | undefined {
    const hit = this.store.get(key);
    if (!hit) return undefined;
    if (Date.now() > hit.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return hit.value;
  }

  set(key: string, value: T): void {
    this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }

  static keyFrom(parts: Array<string | number | boolean | undefined>): string {
    return parts.map((p) => String(p ?? '')).join('|');
  }
}

// Nearby/text search results change slowly enough that a short cache meaningfully
// cuts cost without serving stale "open now" data for long.
export const searchCache = new TtlCache<unknown>(60_000); // 60s
export const detailsCache = new TtlCache<unknown>(5 * 60_000); // 5min
