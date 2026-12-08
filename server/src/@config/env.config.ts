import { DEFAULT_PORT, MIN_JWT_SECRET_LENGTH } from '../@constants/server.constants.js';
import { z } from 'zod';
import { DEFAULT_GEMINI_MODEL } from '../@constants/gemini.constants.js';

export const config = z
  .object({
    PORT: z.coerce.number().int().positive().default(DEFAULT_PORT),
    MONGODB_URI: z.string().min(1),
    JWT_SECRET: z.string().min(MIN_JWT_SECRET_LENGTH),
    GEMINI_API_KEY: z.string().trim().optional(),
    GEMINI_MODEL: z.string().trim().min(1).default(DEFAULT_GEMINI_MODEL),
    SERVE_CLIENT: z.stringbool().optional(),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  })
  .parse(process.env);
