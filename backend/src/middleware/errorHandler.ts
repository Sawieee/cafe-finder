import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { GooglePlacesError } from '../services/placesService';

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: 'Not found' });
}

// Centralized handler: never leak stack traces or raw Google error payloads to
// the client (spec §24/§34) — log the real thing, respond with something friendly.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    res.status(400).json({ error: 'Invalid request parameters', details: err.flatten() });
    return;
  }

  if (err instanceof GooglePlacesError) {
    console.error('[GooglePlacesError]', err.status, err.detail);
    if (err.status === 'OVER_QUERY_LIMIT' || err.status === 'RESOURCE_EXHAUSTED') {
      res.status(503).json({ error: "We're getting a lot of requests right now. Please try again shortly." });
      return;
    }
    res.status(502).json({ error: "We couldn't load cafes right now. Please try again." });
    return;
  }

  console.error('[UnhandledError]', err);
  res.status(500).json({ error: 'Something went wrong on our end.' });
}
