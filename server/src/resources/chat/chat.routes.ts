import { Router } from 'express';
import { authenticateJWT } from '../../@middlewares/authentication/authenticateJWT.js';
import { limitChatRequests } from '../../@middlewares/limitChatRequests.middleware.js';
import { validator } from '../../@middlewares/validator.middleware.js';
import {
  getConversation,
  getHistory,
  postMessage,
  removeConversation,
} from './controller/chat.controller.js';
import { conversationParamsSchema, sendMessageSchema } from './schemas/chat.schema.js';

const validateConversationParams = validator(conversationParamsSchema, 'params');

export const chatRoutes = Router();
chatRoutes.use(authenticateJWT);
chatRoutes.get('/history', getHistory);
chatRoutes.get('/history/:id', validateConversationParams, getConversation);
chatRoutes.delete('/history/:id', validateConversationParams, removeConversation);
chatRoutes.post('/send', limitChatRequests, validator(sendMessageSchema), postMessage);
