import { SESSION_DURATION_SECONDS } from '../../../@constants/auth.constants.js';
import type { RequestHandler, Response } from 'express';
import { sessionCookie, sessionCookieName } from '../../../@config/session.config.js';
import { findUserProfile } from '../../../@dataAccess/user.dataAccess.js';
import type { ValidatedRequestHandler } from '../../../@middlewares/validator.middleware.js';
import type { Credentials, SignupInput } from '../schemas/credentials.schema.js';
import { issueToken, register, verifyCredentials } from '../services/auth.service.js';

type Account = { _id: { toString(): string }; email: string; name?: string | null };

function sendSession(res: Response, user: Account, status: number) {
  res.cookie(sessionCookieName, issueToken(user._id.toString()), {
    ...sessionCookie,
    maxAge: SESSION_DURATION_SECONDS * 1000,
  });
  res.status(status).json({ email: user.email, name: user.name });
}

export const signup: ValidatedRequestHandler<SignupInput> = async (_req, res) => {
  const user = await register(res.locals.input);
  sendSession(res, user, 201);
};

export const login: ValidatedRequestHandler<Credentials> = async (_req, res) => {
  const user = await verifyCredentials(res.locals.input);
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
