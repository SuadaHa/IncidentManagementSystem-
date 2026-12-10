import { Request, Response, NextFunction } from 'express';
export function notFound(_req: Request, res: Response) { res.status(404).json({ message: 'Endpoint not found' }); }
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (err?.name === 'ValidationError') return res.status(400).json({ message: 'Validation failed', details: err.message });
  if (err?.code === 11000) return res.status(409).json({ message: 'An account with this email already exists' });
  console.error(err);
  res.status(500).json({ message: 'An unexpected server error occurred' });
}
