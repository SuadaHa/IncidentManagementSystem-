import { Schema, model, InferSchemaType } from 'mongoose';

export type Role = 'user' | 'support';
const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'support'], default: 'user' }
}, { timestamps: true });
export type UserDocument = InferSchemaType<typeof userSchema>;
export default model('User', userSchema);
