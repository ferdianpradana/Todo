import type { RequestHandler } from 'express';
import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../utils/jwt.js';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw AppError.unauthorized('Missing bearer token');
  }

  try {
    req.userId = verifyToken(header.slice('Bearer '.length)).sub;
  } catch {
    throw AppError.unauthorized('Invalid or expired token');
  }
  next();
};

/** Ambil userId di handler yang sudah lewat requireAuth. */
export function getUserId(req: Express.Request): string {
  if (!req.userId) throw AppError.unauthorized();
  return req.userId;
}
