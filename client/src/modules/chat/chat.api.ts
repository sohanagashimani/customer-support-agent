import { queryOptions } from '@tanstack/react-query';

import { requestJson, requestNoContent, sendRequest } from '../../@api/http';
import {
  CHAT_QUERY_KEY,
  CHAT_STREAM_CONTENT_TYPE,
  TRANSCRIPT_STALE_TIME_MS,
} from '../../@constants/chat.constants';

export type ConversationSummary = { _id: string; title: string };
export type Message = { role: 'user' | 'assistant'; content: string; createdAt?: string };
type Conversation = ConversationSummary & { messages: Message[] };

export const historyQuery = queryOptions({
  queryKey: [...CHAT_QUERY_KEY, 'history'],
  queryFn: ({ signal }) =>
    requestJson<ConversationSummary[]>('/chat/history', { signal }),
});

export const conversationQuery = (id: string | undefined) =>
  queryOptions({
    queryKey: [...CHAT_QUERY_KEY, 'conversation', id],
    enabled: id !== undefined,
    staleTime: TRANSCRIPT_STALE_TIME_MS,
    queryFn: ({ signal }) =>
      requestJson<Conversation>(`/chat/history/${encodeURIComponent(id ?? '')}`, {
        signal,
      }),
  });

export const deleteConversation = (id: string) =>
  requestNoContent(`/chat/history/${encodeURIComponent(id)}`, { method: 'DELETE' });

type ChatEvent =
  | { type: 'delta'; text: string }
  | { type: 'done'; conversation: Conversation }
  | { type: 'error'; message: string };

type StreamOptions = {
  conversationId?: string;
  signal: AbortSignal;
  onDelta: (text: string) => void;
};

export const sendMessage = async (
  message: string,
  { conversationId, signal, onDelta }: StreamOptions,
) => {
  const response = await sendRequest('/chat/send', {
    method: 'POST',
    body: { message, conversationId },
    accept: CHAT_STREAM_CONTENT_TYPE,
    signal,
  });
  if (
    !response.body ||
    !response.headers.get('Content-Type')?.startsWith(CHAT_STREAM_CONTENT_TYPE)
  ) {
    throw new Error('The server did not open a reply stream.');
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let pending = '';
  let completed: Conversation | undefined;
  let streamError: string | undefined;
  let reachedEnd = false;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) {
        reachedEnd = true;
        if (streamError) {
          throw new Error(streamError);
        }
        if (completed) {
          return completed;
        }
        throw new Error('The reply stream ended early. Try again.');
      }
      pending += chunk.value;
      const lines = pending.split('\n');
      pending = lines.pop() ?? '';
      for (const line of lines) {
        const event = JSON.parse(line) as ChatEvent;
        if (event.type === 'done') {
          completed = event.conversation;
        } else if (event.type === 'error') {
          streamError = event.message;
        } else {
          onDelta(event.text);
        }
      }
    }
  } finally {
    if (!reachedEnd) {
      await reader.cancel().catch(() => undefined);
    }
    reader.releaseLock();
  }
};
