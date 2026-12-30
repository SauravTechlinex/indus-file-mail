import cors from 'cors';
import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import authRoutes from './routes/auth.js';
import adminRoutes, { getSiteStatusHandler, submitProfileRequestHandler, submitTierRequestHandler } from './routes/admin.js';
import chatRoutes from './routes/chat.js';

dotenv.config();

export const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Routes - support both /api/auth and /auth
app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);

// Admin & Site Status routes
app.use('/api/admin', adminRoutes);
app.get('/api/site/status', getSiteStatusHandler);
app.post('/api/site/profile-request', submitProfileRequestHandler);
app.post('/api/site/tier-request', submitTierRequestHandler);
app.use('/api/chat', chatRoutes);

// Health check endpoints
const healthHandler = (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'Indus Limited Backend API',
    database: 'MongoDB Atlas',
    timestamp: new Date().toISOString(),
  });
};

app.get('/api/health', healthHandler);
app.get('/health', healthHandler);

export default app;
