import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';

export function errorHandler(_err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: { code: err.code || 'ERROR', message: err.message },
    });
    return;
  }

  // Zod validation error
  if (err && typeof err === 'object' && 'errors' in err) {
    const zodErr = err as { errors: { message: string }[] };
    res.status(400).json({
      error: { code: 'VALIDATION', message: zodErr.errors.map(e => e.message).join('; ') },
    });
    return;
  }

  console.error('[ERROR]', err);
  res.status(500).json({
    error: { code: 'INTERNAL', message: 'Internal server error' },
  });
}
