// server/index.js
// SafeCampus Express Server
// ==================================================================
// Serves both /api/* endpoints and the Vite React production build (/dist).

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import cors from 'cors';

import { supabaseAuth, supabaseUrl } from './config/supabase.js';
import authRoutes      from './routes/auth.routes.js';
import profileRoutes   from './routes/profile.routes.js';
import incidentRoutes  from './routes/incidents.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import campusRoutes    from './routes/campus.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app  = express();
const PORT = process.env.PORT || 3001;
const isProduction = process.env.NODE_ENV === 'production';

// Trust Render's reverse proxy so rateLimit & req.ip use the real client IP
app.set('trust proxy', 1);

// ------------------------------------------------------------------
// Security middleware (Helmet + compatible CSP)
// ------------------------------------------------------------------
app.use(
  helmet({
    contentSecurityPolicy: isProduction
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            imgSrc: ["'self'", 'data:', 'blob:'],
            connectSrc: ["'self'", supabaseUrl],
            fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
            objectSrc: ["'none'"],
            frameAncestors: ["'none'"],
          },
        }
      : false,
  })
);

app.use(
  cors({
    origin: isProduction ? false : ['http://localhost:5173', 'http://localhost:3001'],
    credentials: true,
  })
);

app.use(express.json({ limit: '64kb' }));
app.use(express.urlencoded({ extended: true, limit: '64kb' }));

// ------------------------------------------------------------------
// Rate limiting
// ------------------------------------------------------------------
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait before trying again.' },
});

const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions. Please wait before submitting again.' },
});

app.use('/api', apiLimiter);
app.use('/api/incidents', (req, res, next) => {
  if (req.method === 'POST') return submitLimiter(req, res, next);
  next();
});

// ------------------------------------------------------------------
// Health & readiness checks (public, no secrets or PII)
// ------------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'SafeCampus API',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/ready', async (req, res) => {
  try {
    // Lightweight connectivity check against Supabase Auth settings endpoint
    const response = await fetch(`${supabaseUrl}/auth/v1/health`, {
      headers: { apikey: process.env.SUPABASE_ANON_KEY },
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok && response.status >= 500) {
      return res.status(503).json({ status: 'degraded', supabase: 'unreachable' });
    }

    // Verify client object is initialized
    const clientReady = Boolean(supabaseAuth);
    return res.json({
      status: clientReady ? 'ready' : 'degraded',
      supabase: clientReady ? 'configured' : 'unconfigured',
    });
  } catch {
    return res.status(503).json({ status: 'degraded', supabase: 'unreachable' });
  }
});

// ------------------------------------------------------------------
// API routes
// ------------------------------------------------------------------
app.use('/api/auth',      authRoutes);
app.use('/api/profile',   profileRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/campus',    campusRoutes);

// Unknown API route -> JSON 404
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.path}` });
});

// ------------------------------------------------------------------
// Serve React production build in production
// ------------------------------------------------------------------
const distPath = path.join(__dirname, '..', 'dist');

if (isProduction) {
  app.use(express.static(distPath));

  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.json({
      message: 'SafeCampus API server is running in development mode.',
      note: 'Start the Vite dev server separately on port 5173.',
    });
  });
}

// ------------------------------------------------------------------
// Centralized error handler (must be last)
// ------------------------------------------------------------------
app.use(errorHandler);

// Start listener when run directly (not when imported by test runner)
const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMainModule) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SafeCampus] Server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
}

export default app;
