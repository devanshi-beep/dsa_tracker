import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import problemRoutes from './routes/problems.js';
import topicRoutes from './routes/topics.js';
import aiRoutes from './routes/ai.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(helmet({ crossOriginResourcePolicy: false }));
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean)
  : [];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0) return callback(null, true);
      const clean = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(clean) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use(
  '/api/ai',
  rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 40,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'algovault-api', health: '/api/health' });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'algovault-api', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/ai', aiRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

app.use(errorHandler);

if (!process.env.JWT_SECRET) {
  console.error('[FATAL] JWT_SECRET is not set in environment.');
  process.exit(1);
}

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[API] AlgoVault server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[FATAL] Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
