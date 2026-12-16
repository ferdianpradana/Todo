import type { ErrorRequestHandler, RequestHandler } from 'express';
import { Prisma } from '../generated/prisma/client.js';
import { AppError } from '../utils/AppError.js';

export const notFoundHandler: RequestHandler = (req) => {
  throw new AppError(404, `Route ${req.method} ${req.path} not found`);
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: { message: err.message, details: err.details } });
    return;
  }

  // JSON body rusak
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: { message: 'Invalid JSON body' } });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2025') {
      res.status(404).json({ error: { message: 'Resource not found' } });
      return;
    }
    if (err.code === 'P2002') {
      res.status(409).json({ error: { message: 'Resource already exists' } });
      return;
    }
  }

  console.error(err);
  res.status(500).json({ error: { message: 'Internal server error' } });
};
