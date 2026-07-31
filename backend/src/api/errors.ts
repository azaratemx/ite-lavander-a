import type { NextFunction, Request, Response } from 'express';

export class AppError extends Error {
  status: number;
  codigo?: string;
  extra?: Record<string, unknown>;

  constructor(mensaje: string, status = 400, codigo?: string, extra?: Record<string, unknown>) {
    super(mensaje);
    this.status = status;
    this.codigo = codigo;
    this.extra = extra;
  }
}

export function sendError(res: Response, err: unknown) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      mensaje: err.message,
      codigo: err.codigo,
      ...err.extra,
    });
  }
  console.error(err);
  return res.status(500).json({
    mensaje: 'Ocurrió un error inesperado. Intente de nuevo o contacte a soporte.',
    codigo: 'ERROR_INTERNO',
  });
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  sendError(res, err);
}
