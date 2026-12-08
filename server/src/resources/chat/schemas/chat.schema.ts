import {
  CONVERSATION_ID_PATTERN,
  MAX_MESSAGE_LENGTH,
} from '../../../@constants/chat.constants.js';
import { z } from 'zod';

export const conversationIdSchema = z.string().regex(CONVERSATION_ID_PATTERN);
export const sendMessageSchema = z.object({
  conversationId: conversationIdSchema.optional(),
  message: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
});
export type SendMessage = z.infer<typeof sendMessageSchema>;
