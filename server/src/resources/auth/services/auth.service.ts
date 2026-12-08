import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { config } from '../../../@config/env.config.js';
import {
  BCRYPT_COST,
  JWT_ALGORITHM,
  SESSION_DURATION_SECONDS,
} from '../../../@constants/auth.constants.js';
import { createUser, findUserByEmail } from '../../../@dataAccess/user.dataAccess.js';
import type { Credentials, SignupInput } from '../schemas/credentials.schema.js';

export async function register({ name, email, password }: SignupInput) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  return createUser(name, email, passwordHash);
}

export async function verifyCredentials({ email, password }: Credentials) {
  const user = await findUserByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return null;
  }
  return user;
}

export function issueToken(userId: string) {
  return jwt.sign({}, config.JWT_SECRET, {
    subject: userId,
    expiresIn: SESSION_DURATION_SECONDS,
    algorithm: JWT_ALGORITHM,
  });
}
