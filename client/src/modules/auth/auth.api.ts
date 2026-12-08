import { queryOptions } from '@tanstack/react-query';

import { ApiError, requestJson, requestNoContent } from '../../@api/http';
import {
  SESSION_QUERY_KEY,
  SESSION_STALE_TIME_MS,
} from '../../@constants/auth.constants';

export type Account = { email: string; name?: string | null };
export type Credentials = { email: string; password: string };
export type SignupCredentials = Credentials & { name: string; confirmPassword: string };
export type AuthMode = 'signup' | 'login';

export const sessionQuery = queryOptions({
  queryKey: SESSION_QUERY_KEY,
  staleTime: SESSION_STALE_TIME_MS,
  // Route guards read the session without a mounted query observer.
  gcTime: Infinity,
  queryFn: async ({ signal }) => {
    try {
      return await requestJson<Account>('/auth/me', { signal });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return null;
      }
      throw error;
    }
  },
});

export const authenticate = (mode: AuthMode, body: Credentials | SignupCredentials) =>
  requestJson<Account>(`/auth/${mode}`, { method: 'POST', body });

export const signOut = () => requestNoContent('/auth/logout', { method: 'POST' });
