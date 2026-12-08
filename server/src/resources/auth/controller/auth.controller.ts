import { SESSION_DURATION_SECONDS } from '../../../@constants/auth.constants.js';
import type { RequestHandler, Response } from 'express';
import { sessionCookie, sessionCookieName } from '../../../@config/session.config.js';
import { findUserProfile } from '../../../@dataAccess/user.dataAccess.js';
import { credentialsSchema, signupSchema } from '../schemas/credentials.schema.js';
import { issueToken, register, verifyCredentials } from '../services/auth.service.js';

type Account = { _id: { toString(): string }; email: string; name?: string | null };

function sendSession(res: Response, user: Account, status: number) {
  res.cookie(sessionCookieName, issueToken(user._id.toString()), {
    ...sessionCookie,
    maxAge: SESSION_DURATION_SECONDS * 1000,
  });
  res.status(status).json({ email: user.email, name: user.name });
}

export const signup: RequestHandler = async (req, res) => {
  const user = await register(signupSchema.parse(req.body));
  sendSession(res, user, 201);
};

export const login: RequestHandler = async (req, res) => {
  const user = await verifyCredentials(credentialsSchema.parse(req.body));
  if (!user) {
    res.status(401).json({ error: 'Email or password is incorrect.' });
    return;
  }
  sendSession(res, user, 200);
};

export const logout: RequestHandler = (_req, res) => {
  res.clearCookie(sessionCookieName, sessionCookie).sendStatus(204);
};

export const getSession: RequestHandler = async (_req, res) => {
  const user = await findUserProfile(res.locals.userId);
  if (!user) {
    res.sendStatus(401);
    return;
  }
  res.json({ email: user.email, name: user.name });
};
