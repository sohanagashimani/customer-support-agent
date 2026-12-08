import { API_BASE_PATH } from '../@constants/app.constants';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'DELETE';
  body?: object;
  signal?: AbortSignal;
  accept?: string;
};

export const sendRequest = async (
  path: string,
  { method = 'GET', body, signal, accept }: RequestOptions = {},
) => {
  const headers = new Headers();
  if (accept) {
    headers.set('Accept', accept);
  }
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(API_BASE_PATH + path, {
    method,
    signal,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.ok) {
    return response;
  }

  const payload: unknown = await response.json().catch(() => null);
  const message =
    payload &&
    typeof payload === 'object' &&
    'error' in payload &&
    typeof payload.error === 'string'
      ? payload.error
      : 'The request failed. Please try again.';
  throw new ApiError(response.status, message);
};

export const requestJson = async <T>(
  path: string,
  options?: RequestOptions,
): Promise<T> => {
  const response = await sendRequest(path, options);
  return response.json() as Promise<T>;
};

export const requestNoContent = async (
  path: string,
  options: RequestOptions,
): Promise<void> => {
  await sendRequest(path, options);
};
