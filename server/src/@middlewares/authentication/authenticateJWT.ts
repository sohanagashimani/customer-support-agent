import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../../@config/env.config.js';
import { sessionCookieName } from '../../@config/session.config.js';
import { JWT_ALGORITHM } from '../../@constants/auth.constants.js';

export const authenticateJWT: RequestHandler = (req, res, next) => {
  let token;
  try {
    token = jwt.verify(req.cookies[sessionCookieName] ?? '', config.JWT_SECRET, {
      algorithms: [JWT_ALGORITHM],
    });
  } catch {
    res.status(401).json({ error: 'Sign in to continue.' });
    return;
  }
  if (typeof token === 'string' || !token.sub) {
    res.status(401).json({ error: 'Sign in to continue.' });
    return;
  }
  res.locals.userId = token.sub;
  next();
};
