import { Router } from 'express';
import { authRoutes } from '../resources/auth/auth.routes.js';
import { chatRoutes } from '../resources/chat/chat.routes.js';

export const apiRoutes = Router();
apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/chat', chatRoutes);
apiRoutes.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});
