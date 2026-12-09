import { Router } from 'express';
import { authenticateJWT } from '../../@middlewares/authentication/authenticateJWT.js';
import { validator } from '../../@middlewares/validator.middleware.js';
import { getSession, login, logout, signup } from './controller/auth.controller.js';
import { credentialsSchema, signupSchema } from './schemas/credentials.schema.js';

export const authRoutes = Router();
authRoutes.post('/signup', validator(signupSchema), signup);
authRoutes.post('/login', validator(credentialsSchema), login);
authRoutes.post('/logout', logout);
authRoutes.get('/me', authenticateJWT, getSession);
