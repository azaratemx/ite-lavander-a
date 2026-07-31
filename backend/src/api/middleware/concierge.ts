import type { NextFunction, Request, Response } from 'express';

declare global {
  namespace Express {
    interface Request {
      conciergeId?: string;
    }
  }
}

/** Stub de autenticación: acepta X-Concierge-Id o usa demo. */
export function conciergeMiddleware(req: Request, _res: Response, next: NextFunction) {
  req.conciergeId = req.header('X-Concierge-Id') || 'demo';
  next();
}
