import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User';

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email().max(150),
  password: z.string().min(8).max(100)
});
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });

function issueToken(user: any) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not configured');
  return jwt.sign({ id: user.id, role: user.role }, secret, { expiresIn: '4h' });
}
export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const data = registerSchema.parse(req.body);
    const user = await User.create({
      name: data.name, email: data.email.toLowerCase(),
      passwordHash: await bcrypt.hash(data.password, 12), role: 'user'
    });
    res.status(201).json({ token: issueToken(user), user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { next(e); }
}
export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email.toLowerCase() }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash)))
      return res.status(401).json({ message: 'Email or password is incorrect' });
    res.json({ token: issueToken(user), user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { next(e); }
}
export function profile(req: Request, res: Response) { res.json({ user: req.user }); }
