import type { Response } from 'express';

import { CHAT_STREAM_CONTENT_TYPE } from '../@constants/chat.constants.js';

export const writeEvent = (res: Response, event: object) => {
  if (res.destroyed) {
    return;
  }
  if (!res.headersSent) {
    res.type(CHAT_STREAM_CONTENT_TYPE);
  }
  res.write(JSON.stringify(event) + '\n');
};
