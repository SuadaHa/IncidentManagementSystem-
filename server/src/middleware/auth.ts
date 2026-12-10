import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User, { Role } from '../models/User';

interface TokenPayload { id: string; role: Role; }
export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) return res.status(401).json({ message: 'Authentication required' });
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not configured');
    const decoded = jwt.verify(header.slice(7), secret) as TokenPayload;
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'Invalid authentication' });
    req.user = { id: user.id, role: user.role as Role, name: user.name, email: user.email };
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}
export function requireSupport(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== 'support') return res.status(403).json({ message: 'Support staff permission required' });
  next();
}
