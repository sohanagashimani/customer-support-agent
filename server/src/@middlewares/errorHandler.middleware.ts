import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

import {
  CHAT_STREAM_CONTENT_TYPE,
  REPLY_UNAVAILABLE_MESSAGE,
} from '../@constants/chat.constants.js';
import { ReplyUnavailable } from '../@errors/replyUnavailable.error.js';
import { writeEvent } from '../@server/writeStreamEvent.js';

export const handleError: ErrorRequestHandler = (error: unknown, req, res, next) => {
  if (res.destroyed) {
    return;
  }

  if (!res.headersSent) {
    if (error instanceof ZodError) {
      res.status(400).json({ error: error.issues[0]?.message ?? 'Invalid input.' });
      return;
    }
    if (typeof error === 'object' && error && 'code' in error && error.code === 11000) {
      res.status(409).json({ error: 'An account already uses that email.' });
      return;
    }
    if (
      typeof error === 'object' &&
      error &&
      'status' in error &&
      (error.status === 400 || error.status === 413)
    ) {
      res.status(error.status).json({ error: 'Invalid request body.' });
      return;
    }
  }

  const providerError = error instanceof ReplyUnavailable ? error : undefined;
  const status = providerError?.status ?? 500;
  console.error(
    JSON.stringify({
      event: 'request_failed',
      requestId: res.get('X-Request-Id'),
      method: req.method,
      path: req.path,
      status,
      error: error instanceof Error ? error.name : 'UnknownError',
      ...(providerError && {
        detail: providerError.message,
        ...providerError.diagnostics,
      }),
    }),
  );

  if (res.headersSent) {
    if (res.get('Content-Type')?.startsWith(CHAT_STREAM_CONTENT_TYPE)) {
      writeEvent(res, { type: 'error', message: REPLY_UNAVAILABLE_MESSAGE });
      res.end();
      return;
    }
    next(error);
    return;
  }

  res.status(status).json({
    error: providerError
      ? REPLY_UNAVAILABLE_MESSAGE
      : 'Something went wrong. Please try again.',
  });
};
