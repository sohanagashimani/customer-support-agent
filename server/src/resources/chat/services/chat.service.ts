import {
  MAX_CONVERSATION_MESSAGES,
  MAX_CONVERSATION_TITLE_LENGTH,
} from '../../../@constants/chat.constants.js';
import { MAX_CONTEXT_MESSAGES } from '../../../@constants/gemini.constants.js';
import { SUPPORT_INSTRUCTION } from '../../../@constants/storePolicies.constants.js';
import {
  findConversation,
  saveTurn,
} from '../../../@dataAccess/conversation.dataAccess.js';
import type { SendMessage } from '../schemas/chat.schema.js';
import { ReplyUnavailable } from '../../../@errors/replyUnavailable.error.js';
import { streamGemini } from '../../../@integrations/gemini.js';

type ReplyOptions = { signal?: AbortSignal; onDelta?: (text: string) => void };

export async function sendMessage(
  owner: string,
  { conversationId, message }: SendMessage,
  options: ReplyOptions = {},
) {
  const userMessage = { role: 'user', content: message, createdAt: new Date() } as const;
  const previous = conversationId ? await findConversation(owner, conversationId) : null;
  if (conversationId && !previous) {
    return { outcome: 'missing' } as const;
  }
  if (previous && previous.messages.length >= MAX_CONVERSATION_MESSAGES) {
    return { outcome: 'full' } as const;
  }

  const context = [
    ...(previous?.messages.slice(-MAX_CONTEXT_MESSAGES) ?? []),
    userMessage,
  ];
  let reply = '';
  for await (const delta of streamGemini(context, SUPPORT_INSTRUCTION, options.signal)) {
    reply += delta;
    options.onDelta?.(delta);
  }
  options.signal?.throwIfAborted();
  if (!reply.trim()) {
    throw new ReplyUnavailable(502, 'Gemini returned an empty reply.');
  }

  const conversation = await saveTurn(
    owner,
    conversationId,
    message.slice(0, MAX_CONVERSATION_TITLE_LENGTH),
    [userMessage, { role: 'assistant', content: reply, createdAt: new Date() }],
  );
  if (conversation) {
    return { outcome: 'saved', conversation } as const;
  }

  const exists = conversationId && (await findConversation(owner, conversationId));
  return { outcome: exists ? 'full' : 'missing' } as const;
}
