import { Router } from 'express';
import { directionsQuerySchema } from '../utils/validate';
import { directionsSummary } from '../services/placesService';

export const directionsRouter = Router();

directionsRouter.get('/', async (req, res, next) => {
  try {
    const { originLat, originLng, destLat, destLng } = directionsQuerySchema.parse(req.query);
    const summary = await directionsSummary(originLat, originLng, destLat, destLng);
    res.json(summary);
  } catch (err) {
    next(err);
  }
});
