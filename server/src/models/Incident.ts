import { Schema, model } from 'mongoose';

export const categories = ['Account access', 'Wi-Fi', 'Hardware', 'Software', 'Learning platform', 'Other'] as const;
export const priorities = ['Low', 'Medium', 'High', 'Urgent'] as const;
export const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'] as const;

const incidentSchema = new Schema({
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 },
  category: { type: String, enum: categories, required: true },
  priority: { type: String, enum: priorities, required: true, default: 'Medium' },
  status: { type: String, enum: statuses, default: 'Open' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  resolutionNotes: { type: String, maxlength: 2000, default: '' }
}, { timestamps: true });
incidentSchema.index({ status: 1, priority: 1, category: 1, createdAt: -1 });
incidentSchema.index({ createdBy: 1, createdAt: -1 });
incidentSchema.index({ assignedTo: 1, status: 1 });
export default model('Incident', incidentSchema);
