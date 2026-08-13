import { Router } from 'express';
import { nearbyQuerySchema, searchQuerySchema, placeIdParamSchema } from '../utils/validate';
import { nearbySearch, textSearch, placeDetails } from '../services/placesService';

export const cafesRouter = Router();

cafesRouter.get('/nearby', async (req, res, next) => {
  try {
    const { lat, lng, radius } = nearbyQuerySchema.parse(req.query);
    const cafes = await nearbySearch(lat, lng, radius);
    res.json({ cafes, count: cafes.length });
  } catch (err) {
    next(err);
  }
});

cafesRouter.get('/search', async (req, res, next) => {
  try {
    const { query, lat, lng } = searchQuerySchema.parse(req.query);
    const cafes = await textSearch(query, lat, lng);
    res.json({ cafes, count: cafes.length });
  } catch (err) {
    next(err);
  }
});

cafesRouter.get('/:placeId', async (req, res, next) => {
  try {
    const { placeId } = placeIdParamSchema.parse(req.params);
    const cafe = await placeDetails(placeId);
    res.json({ cafe });
  } catch (err) {
    next(err);
  }
});
