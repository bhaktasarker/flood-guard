import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { seedDatabase } from './db.js';
import authRoutes from './routes/auth.js';
import forecastRoutes from './routes/forecast.js';
import adminRoutes from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 5000);

seedDatabase();

app.use(
  helmet({
    contentSecurityPolicy: false
  })
);
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true,
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'flood-guard-api', timestamp: Date.now() });
});

app.use('/api/auth', authRoutes);
app.use('/api/forecast', forecastRoutes);
app.use('/api/admin', adminRoutes);

// Serve built React frontend in production (single-folder deployment)
const clientDist = path.resolve(__dirname, '..', 'frontend flood guard', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Flood Guard API & Server listening on http://localhost:${PORT}`);
});
