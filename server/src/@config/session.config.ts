import { config } from './env.config.js';
import {
  HOSTED_SESSION_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from '../@constants/auth.constants.js';

export const sessionCookieName =
  config.NODE_ENV === 'production' ? HOSTED_SESSION_COOKIE_NAME : SESSION_COOKIE_NAME;

export const sessionCookie = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: config.NODE_ENV === 'production',
  path: '/',
};
