import rateLimit from 'express-rate-limit';

// Coarse per-IP limit as a backstop against runaway clients / abuse.
// This is on top of the response cache in services/cache.ts, not instead of it.
export const apiRateLimiter = rateLimit({
  windowMs: 60_000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down.' },
});
