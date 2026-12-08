import { rateLimit } from 'express-rate-limit';

import {
  CHAT_SEND_LIMIT,
  CHAT_SEND_LIMIT_MESSAGE,
  CHAT_SEND_WINDOW_MS,
} from '../@constants/chat.constants.js';

export const limitChatRequests = rateLimit({
  windowMs: CHAT_SEND_WINDOW_MS,
  limit: CHAT_SEND_LIMIT,
  keyGenerator: (_req, res) => res.locals.userId,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: CHAT_SEND_LIMIT_MESSAGE },
});
