import type { RequestHandler } from 'express';
import { CHAT_STREAM_CONTENT_TYPE } from '../../../@constants/chat.constants.js';
import {
  deleteConversation,
  findConversation,
  listConversations,
} from '../../../@dataAccess/conversation.dataAccess.js';
import type { ValidatedRequestHandler } from '../../../@middlewares/validator.middleware.js';
import type { ConversationParams, SendMessage } from '../schemas/chat.schema.js';
import { sendMessage } from '../services/chat.service.js';
import { writeEvent } from '../../../@server/writeStreamEvent.js';

type ValidatedChatHandler<Input> = ValidatedRequestHandler<Input, { userId: string }>;

export const getHistory: RequestHandler = async (_req, res) => {
  res.json(await listConversations(res.locals.userId));
};

export const getConversation: ValidatedChatHandler<ConversationParams> = async (
  _req,
  res,
) => {
  const { id } = res.locals.input;
  const conversation = await findConversation(res.locals.userId, id);
  if (!conversation) {
    res.status(404).json({ error: 'Conversation not found.' });
    return;
  }
  res.json(conversation);
};

export const removeConversation: ValidatedChatHandler<ConversationParams> = async (
  _req,
  res,
) => {
  const { id } = res.locals.input;
  const { deletedCount } = await deleteConversation(res.locals.userId, id);
  if (!deletedCount) {
    res.status(404).json({ error: 'Conversation not found.' });
    return;
  }
  res.sendStatus(204);
};

export const postMessage: ValidatedChatHandler<SendMessage> = async (req, res) => {
  const { input } = res.locals;
  const streaming = req.get('Accept') === CHAT_STREAM_CONTENT_TYPE;
  const abort = new AbortController();
  const cancel = () => abort.abort();
  res.once('close', cancel);
  try {
    const result = await sendMessage(res.locals.userId, input, {
      signal: abort.signal,
      onDelta: streaming ? text => writeEvent(res, { type: 'delta', text }) : undefined,
    });
    if (result.outcome !== 'saved') {
      const full = result.outcome === 'full';
      const message = full
        ? 'This conversation is full. Start a new chat.'
        : 'Conversation not found.';
      if (res.headersSent) {
        writeEvent(res, { type: 'error', message });
        res.end();
      } else {
        res.status(full ? 409 : 404).json({ error: message });
      }
      return;
    }
    if (streaming) {
      writeEvent(res, { type: 'done', conversation: result.conversation });
      res.end();
    } else {
      res.json(result.conversation);
    }
  } finally {
    res.off('close', cancel);
  }
};
