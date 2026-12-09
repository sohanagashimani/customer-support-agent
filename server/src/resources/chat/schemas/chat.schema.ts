import {
  CONVERSATION_ID_PATTERN,
  MAX_MESSAGE_LENGTH,
} from '../../../@constants/chat.constants.js';
import { z } from 'zod';

const conversationIdSchema = z.string().regex(CONVERSATION_ID_PATTERN);

export const conversationParamsSchema = z.object({ id: conversationIdSchema });
export type ConversationParams = z.infer<typeof conversationParamsSchema>;

export const sendMessageSchema = z.object({
  conversationId: conversationIdSchema.optional(),
  message: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
});
export type SendMessage = z.infer<typeof sendMessageSchema>;
