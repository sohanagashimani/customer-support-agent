import { Router } from 'express';
import { authenticateJWT } from '../../@middlewares/authentication/authenticateJWT.js';
import { limitChatRequests } from '../../@middlewares/limitChatRequests.middleware.js';
import {
  getConversation,
  getHistory,
  postMessage,
  removeConversation,
} from './controller/chat.controller.js';

export const chatRoutes = Router();
chatRoutes.use(authenticateJWT);
chatRoutes.get('/history', getHistory);
chatRoutes.get('/history/:id', getConversation);
chatRoutes.delete('/history/:id', removeConversation);
chatRoutes.post('/send', limitChatRequests, postMessage);
