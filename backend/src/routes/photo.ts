import { Router } from 'express';
import axios from 'axios';
import { z } from 'zod';
import { env } from '../config/env';

export const photoRouter = Router();

const photoQuerySchema = z.object({
  ref: z.string().min(5),
  maxWidth: z.coerce.number().min(50).max(1600).default(400),
});

// Streams the actual image bytes back through our server so the client never
// needs a Google key to render a photo.
photoRouter.get('/', async (req, res, next) => {
  try {
    const { ref, maxWidth } = photoQuerySchema.parse(req.query);
    const response = await axios.get('https://maps.googleapis.com/maps/api/place/photo', {
      params: { photo_reference: ref, maxwidth: maxWidth, key: env.googleMapsServerKey },
      responseType: 'stream',
      timeout: 8000,
    });
    res.setHeader('Content-Type', response.headers['content-type'] ?? 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    response.data.pipe(res);
  } catch (err) {
    next(err);
  }
});
