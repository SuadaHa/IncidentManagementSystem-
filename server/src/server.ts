import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDatabase } from './config/db';
import api from './routes/api';
import { errorHandler, notFound } from './middleware/errors';
import User from './models/User';
import Incident from './models/Incident';
import IncidentHistory from './models/IncidentHistory';
import bcrypt from 'bcryptjs';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api', api);
app.use(notFound);
app.use(errorHandler);

async function seedDemoData() {
  if (await User.countDocuments() > 0) return;
  const [support, student] = await User.create([
    { name: 'Alex Morgan', email: 'support@campus.test', passwordHash: await bcrypt.hash('Support123!', 12), role: 'support' },
    { name: 'Jamie Taylor', email: 'student@campus.test', passwordHash: await bcrypt.hash('Student123!', 12), role: 'user' }
  ]);
  const incidents = await Incident.create([
    { title: 'Unable to connect to campus Wi-Fi', description: 'My laptop disconnects from the campus wireless network every few minutes in the library.', category: 'Wi-Fi', priority: 'High', status: 'In Progress', createdBy: student._id, assignedTo: support._id },
    { title: 'Learning platform login issue', description: 'The learning platform displays an error after I enter my university credentials.', category: 'Learning platform', priority: 'Medium', status: 'Open', createdBy: student._id },
    { title: 'Lab workstation will not start', description: 'The workstation in laboratory B12 does not power on when the power button is pressed.', category: 'Hardware', priority: 'Urgent', status: 'Open', createdBy: student._id }
  ]);
  await IncidentHistory.insertMany(incidents.map(i => ({ incidentId: i._id, updatedBy: student._id, action: 'Demo incident created', newStatus: i.status })));
  console.log('Demo accounts and incidents seeded');
}

const port = Number(process.env.PORT) || 5000;
connectDatabase().then(seedDemoData).then(() => app.listen(port, () => console.log(`API listening on ${port}`)))
  .catch(err => { console.error('Startup failed:', err); process.exit(1); });
