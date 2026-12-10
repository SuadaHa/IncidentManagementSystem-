import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, register, profile } from '../controllers/authController';
import { createIncident, listIncidents, getIncident, updateIncident, incidentHistory, dashboard, supportUsers } from '../controllers/incidentController';
import { authenticate, requireSupport } from '../middleware/auth';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });
router.post('/auth/register', authLimiter, register);
router.post('/auth/login', authLimiter, login);
router.get('/users/profile', authenticate, profile);
router.get('/incidents', authenticate, listIncidents);
router.post('/incidents', authenticate, createIncident);
router.get('/incidents/:id', authenticate, getIncident);
router.get('/incidents/:id/history', authenticate, incidentHistory);
router.patch('/incidents/:id', authenticate, requireSupport, updateIncident);
router.get('/dashboard', authenticate, requireSupport, dashboard);
router.get('/support-users', authenticate, requireSupport, supportUsers);
export default router;
