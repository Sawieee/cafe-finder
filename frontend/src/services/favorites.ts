/**
 * localStorage-backed favorites store. The shape mirrors the FavoriteCafe Prisma
 * model (see backend/prisma/schema.prisma) — once auth ships, swap this module's
 * internals for calls to a `/api/favorites` endpoint without touching callers.
 */
const KEY = 'cafe-finder:favorites';

function read(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function write(ids: Set<string>) {
  localStorage.setItem(KEY, JSON.stringify([...ids]));
}

export const favoritesStore = {
  list(): string[] {
    return [...read()];
  },
  has(placeId: string): boolean {
    return read().has(placeId);
  },
  toggle(placeId: string): boolean {
    const ids = read();
    const nowFavorited = !ids.has(placeId);
    if (nowFavorited) ids.add(placeId);
    else ids.delete(placeId);
    write(ids);
    return nowFavorited;
  },
};
