import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';

import { ApiError } from '../../@api/http';
import { STORE_NAME } from '../../@constants/app.constants';
import { REPLY_UNAVAILABLE_MESSAGE } from '../../@constants/chat.constants';
import { sessionQuery } from '../auth/auth.api';
import { ChatComposer } from './ChatComposer';
import { ChatWelcome } from './ChatWelcome';
import { conversationQuery, historyQuery, sendMessage } from './chat.api';

export const ChatPage = ({ conversationId }: { conversationId?: string }) => {
  const [draft, setDraft] = useState('');
  const [partialReply, setPartialReply] = useState('');
  const activeReply = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const conversation = useQuery(conversationQuery(conversationId));
  const send = useMutation({
    mutationFn: async ({
      message,
      controller,
    }: {
      message: string;
      controller: AbortController;
    }) => {
      try {
        return await sendMessage(message, {
          conversationId,
          signal: controller.signal,
          onDelta: text => setPartialReply(reply => reply + text),
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return undefined;
        }
        throw error;
      }
    },
    onSuccess: async result => {
      if (!result || !queryClient.getQueryData(sessionQuery.queryKey)) {
        return;
      }
      queryClient.setQueryData(conversationQuery(result._id).queryKey, result);
      void queryClient.invalidateQueries({ queryKey: historyQuery.queryKey });
      if (!conversationId) {
        await navigate({ to: '/chat/$id', params: { id: result._id } });
      }
    },
    onSettled: (result, _error, { controller, message }) => {
      if (activeReply.current === controller) {
        activeReply.current = null;
        if (!result) {
          setDraft(draft => draft || message);
        }
      }
    },
  });

  const messages = conversation.data?.messages;
  const isLoading = Boolean(conversationId) && conversation.isPending;
  const sendError =
    send.error instanceof ApiError && send.error.status >= 400 && send.error.status < 500
      ? send.error.message
      : send.error && REPLY_UNAVAILABLE_MESSAGE;

  useEffect(() => {
    if (messages?.length || send.isPending) {
      bottom.current?.scrollIntoView({ block: 'end' });
    }
  }, [messages, partialReply, send.isPending]);

  useEffect(() => () => activeReply.current?.abort(), []);

  const submit = (message: string) => {
    if (activeReply.current) {
      return;
    }
    const controller = new AbortController();
    activeReply.current = controller;
    setDraft('');
    setPartialReply('');
    send.mutate({ message, controller });
  };

  return (
    <main className="chat">
      <header className="chat-header">
        <h1>Store support</h1>
      </header>
      <div className="chat-scroll">
        <section className="transcript" aria-label="Messages">
          {!conversationId && !send.isPending && <ChatWelcome onChoose={setDraft} />}
          {isLoading && (
            <p className="status" role="status">
              Loading conversation…
            </p>
          )}
          {conversation.error && (
            <p className="error" role="alert">
              {conversation.error.message}
            </p>
          )}
          <div className="message-list" role="log" aria-label="Conversation transcript">
            {messages?.map((message, index) => (
              <article key={index} className={`message message--${message.role}`}>
                <strong>
                  {message.role === 'user' ? 'You' : `${STORE_NAME} Support`}
                </strong>
                <p>{message.content}</p>
              </article>
            ))}
            {send.isPending && !send.variables.controller.signal.aborted && (
              <>
                <article className="message message--user">
                  <strong>You</strong>
                  <p>{send.variables.message}</p>
                </article>
                <article className="message message--assistant">
                  <strong>{STORE_NAME} Support</strong>
                  {partialReply ? (
                    <p>{partialReply}</p>
                  ) : (
                    <div className="reply-dots" role="status">
                      <span className="sr-only">Preparing a reply</span>
                      <span aria-hidden="true" />
                      <span aria-hidden="true" />
                      <span aria-hidden="true" />
                    </div>
                  )}
                </article>
              </>
            )}
          </div>
          <div ref={bottom} />
        </section>
      </div>
      <ChatComposer
        draft={draft}
        onDraftChange={setDraft}
        onSend={submit}
        onStop={() => activeReply.current?.abort()}
        pending={send.isPending}
        disabled={isLoading || !!conversation.error}
        error={sendError ?? undefined}
      />
    </main>
  );
};
