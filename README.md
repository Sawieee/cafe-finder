# Cafe Finder

A coffee-shop discovery app built on Google Maps Platform. Live location, nearby cafe
search, filters, cafe details, and turn-by-turn directions handoff to Google Maps.

This repo is a **two-package monorepo**:

```
cafe-finder/
├── backend/     Express + TypeScript API that proxies Google Maps Platform
│                (keeps your server-side API key off the browser)
├── frontend/    React + TypeScript + Vite + Tailwind client
└── README.md    you are here
```

## Why a backend at all?

The Maps JavaScript API needs a **browser key** (safe to expose, restrict by HTTP
referrer). But Places/Directions/Geocoding *server-side* calls can instead use a
**server key with no referrer restriction**, which is more powerful and easier to
lock down by IP. Routing cafe search and place-details through our own `/api/cafes/*`
endpoints means:

- the server key never reaches the browser
- we can cache/throttle Google calls in one place (cost control)
- we can add auth, rate limiting, and a database later without touching the frontend's
  public contract

The frontend still loads the Maps **JavaScript API** directly in the browser (for the
interactive map itself) using the separate, referrer-restricted browser key — that one
is meant to be public.

---

## 1. Requirements

- Node.js 20+
- npm 10+ (pnpm/yarn also work)
- A Google Cloud project with billing enabled
- PostgreSQL 14+ (only needed once you turn on favorites/history persistence — see §5)

## 2. Google Cloud setup

1. Create (or pick) a project at https://console.cloud.google.com.
2. Enable these APIs under **APIs & Services → Library**:
   - Maps JavaScript API
   - Places API (New)
   - Geocoding API
   - Directions API
3. Create **two** API keys under **APIs & Services → Credentials**:
   - **Browser key** (`VITE_GOOGLE_MAPS_BROWSER_KEY`) — restrict by *HTTP referrers*:
     `http://localhost:5173/*` for dev, your production domain for prod. Restrict
     "API restrictions" to Maps JavaScript API only.
   - **Server key** (`GOOGLE_MAPS_SERVER_KEY`) — restrict by *IP address* (your
     server's IP, or leave open in local dev). Restrict "API restrictions" to Places
     API, Geocoding API, Directions API.
4. Put both keys into `.env` files (see §3) — never into source code, never into Git.

## 3. Environment variables

**`backend/.env`** (copy from `backend/.env.example`):

| Variable | Description |
|---|---|
| `GOOGLE_MAPS_SERVER_KEY` | Server-side key, IP-restricted, used for Places/Directions/Geocoding |
| `DATABASE_URL` | Postgres connection string, e.g. `postgresql://user:pass@localhost:5432/cafefinder` |
| `PORT` | API port, default `4000` |
| `CORS_ORIGIN` | Frontend origin allowed to call the API, e.g. `http://localhost:5173` |

**`frontend/.env`** (copy from `frontend/.env.example`):

| Variable | Description |
|---|---|
| `VITE_GOOGLE_MAPS_BROWSER_KEY` | Referrer-restricted browser key, used only to render the map |
| `VITE_API_BASE_URL` | Backend base URL, e.g. `http://localhost:4000` |

## 4. Install & run (development)

```bash
# backend
cd backend
npm install
cp .env.example .env        # fill in your keys
npx prisma generate
npx prisma migrate dev --name init   # only if DATABASE_URL is set
npm run dev                 # http://localhost:4000

# frontend (new terminal)
cd frontend
npm install
cp .env.example .env        # fill in your browser key
npm run dev                 # http://localhost:5173
```

## 5. Database (optional for MVP)

The app runs without Postgres — favorites and search history fall back to
`localStorage` in the browser. Set `DATABASE_URL` and run the Prisma migration to
switch on server-side persistence (needed once you add real user accounts). See
`backend/prisma/schema.prisma`.

## 6. Production build

```bash
cd backend && npm run build && npm start
cd frontend && npm run build   # outputs static files in frontend/dist, deploy behind any static host / CDN
```

Set `CORS_ORIGIN` on the backend to your real frontend domain, and re-restrict both
Google keys to production referrers/IPs before going live.

## 7. Architecture at a glance

```
Browser
 ├─ Maps JavaScript API (direct, browser key)   → renders the map, markers
 └─ fetch('/api/cafes/...')  ───────────────────┐
                                                 ▼
                                     Express backend (server key)
                                        ├─ Places API (nearby/text search, details)
                                        ├─ Directions API
                                        ├─ Geocoding API
                                        ├─ in-memory cache (cost control)
                                        └─ Postgres via Prisma (favorites, history)
```

## 8. API endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/cafes/nearby?lat&lng&radius` | Nearby Search for cafes around a point |
| GET | `/api/cafes/search?query&lat&lng` | Text Search (e.g. "coffee in Angeles City") |
| GET | `/api/cafes/:placeId` | Place Details (hours, phone, website, photos) |
| GET | `/api/directions?originLat&originLng&destLat&destLng` | Directions summary |
| GET | `/api/health` | Health check |

All endpoints validate query params and return normalized JSON — see
`backend/src/routes` and `frontend/src/types/cafe.ts` for the shared shape.

## 9. What's implemented vs. scaffolded

**Implemented (P0):** map, live geolocation with movement-threshold refresh, nearby
search, cafe list + details, distance formatting, directions handoff, search,
responsive layout, error/loading/empty states, backend proxy + caching, Prisma schema.

**Scaffolded, ready to extend (P1/P2):** favorites and search history are wired to
`localStorage` behind an interface (`frontend/src/services/favorites.ts`) that's a
drop-in swap for the `FavoriteCafe`/`SearchHistory` Prisma models already defined;
auth, reviews, and the admin/owner dashboards are intentionally left as follow-ups
per the MVP priority order.

## 10. Tests

```bash
cd backend && npm test
cd frontend && npm test
```

Covers distance calculation/formatting, filter/sort logic, param validation, and
Google API response normalization.

## 11. Terms

This project uses Google Maps Platform data. Keep required attribution visible in
the UI, and follow Google's Places API caching/storage policies — the backend cache
here is short-lived (cost control) and is not a substitute for Google's own storage
terms; re-request stale place data rather than persisting it indefinitely.
