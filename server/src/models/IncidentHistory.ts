import { Schema, model } from 'mongoose';
const historySchema = new Schema({
  incidentId: { type: Schema.Types.ObjectId, ref: 'Incident', required: true, index: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true, maxlength: 100 },
  previousStatus: { type: String, default: '' },
  newStatus: { type: String, default: '' },
  notes: { type: String, default: '', maxlength: 2000 }
}, { timestamps: true });
export default model('IncidentHistory', historySchema);
