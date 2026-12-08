import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';

import { config } from '../@config/env.config.js';

export const requestContext: RequestHandler = (req, res, next) => {
  const requestId = randomUUID();
  res.set('X-Request-Id', requestId);

  if (config.NODE_ENV === 'development') {
    const startedAt = performance.now();
    const path = req.baseUrl + req.path;
    res.once('finish', () => {
      console.info(
        JSON.stringify({
          event: 'request_completed',
          requestId,
          method: req.method,
          path,
          status: res.statusCode,
          elapsedMs: Math.round(performance.now() - startedAt),
        }),
      );
    });
  }

  next();
};
