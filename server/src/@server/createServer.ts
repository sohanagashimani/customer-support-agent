import { API_BASE_PATH, JSON_BODY_LIMIT } from '../@constants/server.constants.js';
import express from 'express';
import cookieParser from 'cookie-parser';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../@config/env.config.js';
import { handleError } from '../@middlewares/errorHandler.middleware.js';
import { requestContext } from '../@middlewares/requestContext.middleware.js';
import { apiRoutes } from '../@routes/index.js';

export function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(API_BASE_PATH, requestContext);
  app.use(express.json({ limit: JSON_BODY_LIMIT }));
  app.use(cookieParser());
  app.use(
    API_BASE_PATH,
    (req, res, next) => {
      res.set('Cache-Control', 'no-store');
      if (req.get('Sec-Fetch-Site') === 'cross-site' && req.method !== 'GET') {
        res.sendStatus(403);
        return;
      }
      next();
    },
    apiRoutes,
  );

  if (config.SERVE_CLIENT ?? config.NODE_ENV === 'production') {
    const staticRoot = fileURLToPath(new URL('../../../client/dist', import.meta.url));
    app.use(express.static(staticRoot));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(resolve(staticRoot, 'index.html'));
    });
  }

  app.use(handleError);
  return app;
}
