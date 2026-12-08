import { GoogleGenAI } from '@google/genai';

import { config } from '../@config/env.config.js';
import {
  GEMINI_API_VERSION,
  GEMINI_MAX_OUTPUT_TOKENS,
  GEMINI_TIMEOUT_MS,
} from '../@constants/gemini.constants.js';
import { ReplyUnavailable } from '../@errors/replyUnavailable.error.js';

type Message = { role: 'user' | 'assistant'; content: string };

export async function* streamGemini(
  messages: Message[],
  systemInstruction: string,
  signal?: AbortSignal,
) {
  if (!config.GEMINI_API_KEY) {
    throw new ReplyUnavailable(503, 'Gemini is not configured on the server.');
  }

  const timeout = AbortSignal.timeout(GEMINI_TIMEOUT_MS);
  const abortSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
  const client = new GoogleGenAI({
    apiKey: config.GEMINI_API_KEY,
    httpOptions: { apiVersion: GEMINI_API_VERSION },
  });
  const startedAt = performance.now();
  let receivedText = false;

  try {
    const stream = await client.models.generateContentStream({
      model: config.GEMINI_MODEL,
      contents: messages.map(message => ({
        role: message.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: message.content }],
      })),
      config: {
        systemInstruction,
        maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS,
        abortSignal,
      },
    });
    for await (const chunk of stream) {
      abortSignal.throwIfAborted();
      if (chunk.text) {
        receivedText = true;
        yield chunk.text;
      }
    }
  } catch (error) {
    signal?.throwIfAborted();
    const status = error instanceof Error && 'status' in error ? error.status : undefined;
    const diagnostics = {
      model: config.GEMINI_MODEL,
      apiVersion: GEMINI_API_VERSION,
      elapsedMs: Math.round(performance.now() - startedAt),
      stage: receivedText ? 'streaming' : 'before first text',
      ...(typeof status === 'number' ? { upstreamStatus: status } : {}),
    };
    if (timeout.aborted) {
      throw new ReplyUnavailable(504, 'Gemini request timed out.', diagnostics);
    }
    if (status === 402) {
      throw new ReplyUnavailable(
        503,
        'Gemini returned HTTP 402. Check the linked AI Studio project’s billing and credits.',
        diagnostics,
      );
    }
    if (status === 401 || status === 403) {
      throw new ReplyUnavailable(
        502,
        'Gemini rejected the server API key. Check the key and its permissions.',
        diagnostics,
      );
    }
    if (status === 429) {
      throw new ReplyUnavailable(
        503,
        'Gemini quota is temporarily unavailable. Try again later.',
        diagnostics,
      );
    }
    throw new ReplyUnavailable(502, 'Gemini request failed.', diagnostics);
  }
}
