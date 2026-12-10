import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import mongoose from 'mongoose';
import Incident, { categories, priorities, statuses } from '../models/Incident';
import IncidentHistory from '../models/IncidentHistory';
import User from '../models/User';

const createSchema = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(10).max(3000),
  category: z.enum(categories),
  priority: z.enum(priorities)
});
const updateSchema = z.object({
  status: z.enum(statuses).optional(),
  assignedTo: z.string().nullable().optional(),
  notes: z.string().max(2000).optional(),
  resolutionNotes: z.string().max(2000).optional()
}).refine(v => Object.keys(v).length > 0, 'At least one field is required');

export async function listIncidents(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const filter: any = {};
    if (req.user!.role !== 'support') filter.createdBy = req.user!.id;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.q) filter.$or = [
      { title: { $regex: String(req.query.q), $options: 'i' } },
      { description: { $regex: String(req.query.q), $options: 'i' } }
    ];
    const [items, total] = await Promise.all([
      Incident.find(filter).populate('createdBy', 'name email').populate('assignedTo', 'name email')
        .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Incident.countDocuments(filter)
    ]);
    res.json({ items, page, pages: Math.ceil(total / limit), total });
  } catch (e) { next(e); }
}
export async function createIncident(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createSchema.parse(req.body);
    const incident = await Incident.create({ ...data, createdBy: req.user!.id });
    await IncidentHistory.create({ incidentId: incident.id, updatedBy: req.user!.id, action: 'Incident created', newStatus: 'Open' });
    res.status(201).json({ incident });
  } catch (e) { next(e); }
}
export async function getIncident(req: Request, res: Response, next: NextFunction) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid incident ID' });
    const incident = await Incident.findById(req.params.id).populate('createdBy', 'name email').populate('assignedTo', 'name email');
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    if (req.user!.role !== 'support' && incident.createdBy._id.toString() !== req.user!.id)
      return res.status(403).json({ message: 'You cannot access this incident' });
    res.json({ incident });
  } catch (e) { next(e); }
}
export async function updateIncident(req: Request, res: Response, next: NextFunction) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid incident ID' });
    const data = updateSchema.parse(req.body);
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    const previousStatus = incident.status;
    if (data.status) incident.status = data.status;
    if (data.resolutionNotes !== undefined) incident.resolutionNotes = data.resolutionNotes;
    if (data.assignedTo !== undefined) {
      if (data.assignedTo === null) incident.assignedTo = null;
      else {
        if (!mongoose.isValidObjectId(data.assignedTo)) return res.status(400).json({ message: 'Invalid assignee ID' });
        const assignee = await User.findOne({ _id: data.assignedTo, role: 'support' });
        if (!assignee) return res.status(400).json({ message: 'Assignee must be a support user' });
        incident.assignedTo = assignee._id;
      }
    }
    await incident.save();
    await IncidentHistory.create({
      incidentId: incident.id, updatedBy: req.user!.id, action: 'Incident updated',
      previousStatus, newStatus: incident.status, notes: data.notes || data.resolutionNotes || ''
    });
    res.json({ incident });
  } catch (e) { next(e); }
}
export async function incidentHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    if (req.user!.role !== 'support' && incident.createdBy.toString() !== req.user!.id)
      return res.status(403).json({ message: 'You cannot access this history' });
    const history = await IncidentHistory.find({ incidentId: incident.id }).populate('updatedBy', 'name').sort({ createdAt: 1 });
    res.json({ history });
  } catch (e) { next(e); }
}
export async function dashboard(_req: Request, res: Response, next: NextFunction) {
  try {
    const [total, statusesAgg, prioritiesAgg, recent] = await Promise.all([
      Incident.countDocuments(),
      Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Incident.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Incident.find().sort({ createdAt: -1 }).limit(5).populate('createdBy', 'name').populate('assignedTo', 'name')
    ]);
    res.json({ total, statuses: statusesAgg, priorities: prioritiesAgg, recent });
  } catch (e) { next(e); }
}
export async function supportUsers(_req: Request, res: Response, next: NextFunction) {
  try { res.json({ users: await User.find({ role: 'support' }).select('name email') }); }
  catch (e) { next(e); }
}
