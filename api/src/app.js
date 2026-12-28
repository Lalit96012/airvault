import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { createAuthRouter } from './routes/auth.js';

export function createApp({ config, users, isDbReady }) {
  const app = express();
  app.set('trust proxy', config.TRUST_PROXY);
  app.use(helmet());
  app.use(cors({ origin: config.CORS_ORIGINS, credentials: true, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] }));
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  const limiter = (limit, extra = {}) => rateLimit({
    windowMs: config.RATE_LIMIT_WINDOW_MIN * 60 * 1000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again later.' },
    ...extra,
  });

  // Registered before the limiter so uptime monitors never use up the quota.
  app.get('/api/health', (req, res) => {
    const up = isDbReady();
    res.status(up ? 200 : 503).json({ status: up ? 'ok' : 'degraded', db: up ? 'up' : 'down' });
  });

  app.use('/api', limiter(config.RATE_LIMIT_MAX));
  app.use('/api/auth', createAuthRouter({
    config,
    users,
    registerLimiter: limiter(config.AUTH_RATE_LIMIT_MAX),
    loginLimiter: limiter(config.AUTH_RATE_LIMIT_MAX, { skipSuccessfulRequests: true }),
  }));

  app.use((req, res) => res.status(404).json({ error: 'Not found' }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status >= 400 && err.status < 500 ? err.status : 500;
    res.status(status).json({ error: status < 500 ? 'Bad request' : 'Internal server error' });
  });
  return app;
}
