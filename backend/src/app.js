import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { ensureInitialData } from './utils/seedDatabase.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import postRoutes from './routes/postRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import accountRoutes from './routes/accountRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import oauthRoutes from './routes/oauthRoutes.js';
import publishingHistoryRoutes from './routes/publishingHistoryRoutes.js';

const app = express();

let dbReadyPromise = null;
async function ensureDatabaseReady() {
  if (!dbReadyPromise) {
    dbReadyPromise = (async () => {
      await connectDB();
      await ensureInitialData();
    })().catch((err) => {
      dbReadyPromise = null;
      throw err;
    });
  }
  return dbReadyPromise;
}

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'postpilot-backend',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', async (_req, _res, next) => {
  try {
    await ensureDatabaseReady();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/oauth', oauthRoutes);
app.use('/api/publishing-history', publishingHistoryRoutes);

app.use(notFound);
app.use(errorHandler);

export { app, ensureDatabaseReady };
export default app;
