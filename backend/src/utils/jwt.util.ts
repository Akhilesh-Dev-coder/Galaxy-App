import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthUserPayload } from '../types/express';

export const signToken = (payload: AuthUserPayload): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as any,
  });
};

export const verifyToken = (token: string): AuthUserPayload | null => {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthUserPayload;
    return decoded;
  } catch (_error) {
    return null;
  }
};
