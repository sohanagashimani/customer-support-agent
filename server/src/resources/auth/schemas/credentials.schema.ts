import {
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_LENGTH,
} from '../../../@constants/auth.constants.js';
import { z } from 'zod';

export const credentialsSchema = z.object({
  email: z
    .email()
    .max(MAX_EMAIL_LENGTH)
    .transform(value => value.toLowerCase()),
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH)
    .refine(
      value => Buffer.byteLength(value) <= MAX_PASSWORD_BYTES,
      'Password exceeds bcrypt input limit',
    ),
});

export type Credentials = z.infer<typeof credentialsSchema>;

export const signupSchema = credentialsSchema
  .extend({
    name: z.string().trim().min(1, 'Name is required.').max(MAX_NAME_LENGTH),
    confirmPassword: z.string(),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export type SignupInput = z.infer<typeof signupSchema>;
