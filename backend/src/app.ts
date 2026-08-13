import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { cafesRouter } from './routes/cafes';
import { directionsRouter } from './routes/directions';
import { photoRouter } from './routes/photo';
import { apiRateLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json());
  app.use('/api', apiRateLimiter);

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/cafes', cafesRouter);
  app.use('/api/directions', directionsRouter);
  app.use('/api/photo', photoRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
