import type { RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../utils/AppError.js';

interface Schemas {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
}

/**
 * Validasi req.body / req.query / req.params dengan zod.
 * Hasil parse (sudah di-coerce & di-strip) disimpan di res.locals.query
 * karena req.query read-only di Express 5.
 */
export function validate(schemas: Schemas): RequestHandler {
  return (req, res, next) => {
    const issues: z.core.$ZodIssue[] = [];

    for (const key of ['body', 'query', 'params'] as const) {
      const schema = schemas[key];
      if (!schema) continue;
      const result = schema.safeParse(req[key] ?? {});
      if (!result.success) {
        issues.push(...result.error.issues.map((i) => ({ ...i, path: [key, ...i.path] })));
        continue;
      }
      if (key === 'query') res.locals.query = result.data;
      else req[key] = result.data;
    }

    if (issues.length > 0) {
      throw new AppError(
        400,
        'Validation failed',
        issues.map((i) => ({ path: i.path.slice(1).join('.') || i.path[0]!.toString(), message: i.message })),
      );
    }
    next();
  };
}
