import { Router } from 'express';
import { authenticateJWT } from '../../@middlewares/authentication/authenticateJWT.js';
import { getSession, login, logout, signup } from './controller/auth.controller.js';

export const authRoutes = Router();
authRoutes.post('/signup', signup);
authRoutes.post('/login', login);
authRoutes.post('/logout', logout);
authRoutes.get('/me', authenticateJWT, getSession);
