import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

vi.mock('../config/env', () => ({
  env: {
    port: 4000,
    corsOrigin: '*',
    googleMapsServerKey: 'test-key',
    databaseUrl: null,
    nodeEnv: 'test',
  },
}));

vi.mock('axios', () => ({
  default: {
    get: vi.fn(),
  },
}));

import axios from 'axios';
import { createApp } from '../app';

const mockedGet = axios.get as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
  mockedGet.mockReset();
});

describe('GET /api/cafes/nearby', () => {
  it('returns 400 for missing coordinates', async () => {
    const app = createApp();
    const res = await request(app).get('/api/cafes/nearby');
    expect(res.status).toBe(400);
  });

  it('normalizes a successful Google response', async () => {
    mockedGet.mockResolvedValueOnce({
      data: {
        status: 'OK',
        results: [
          {
            place_id: 'abc123',
            name: 'Sample Cafe',
            geometry: { location: { lat: 15.14, lng: 120.59 } },
            vicinity: 'Somewhere',
            rating: 4.6,
            user_ratings_total: 120,
            opening_hours: { open_now: true },
          },
        ],
      },
    });

    const app = createApp();
    const res = await request(app).get('/api/cafes/nearby?lat=15.14&lng=120.59&radius=1000');

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.cafes[0]).toMatchObject({ id: 'abc123', name: 'Sample Cafe', isOpen: true });
  });

  it('never leaks the raw Google error to the client', async () => {
    mockedGet.mockResolvedValueOnce({
      data: { status: 'OVER_QUERY_LIMIT', error_message: 'quota exceeded' },
    });

    const app = createApp();
    const res = await request(app).get('/api/cafes/nearby?lat=15.14&lng=120.59');

    expect(res.status).toBe(503);
    expect(res.body.error).not.toMatch(/quota/i);
  });
});
