import express from 'express';
import cors from 'cors';
import projectsRouter from './routes/projects';
import snapshotsRouter from './routes/snapshots';
import historyRouter from './routes/history';
import integrationsRouter from './routes/integrations';

const app = express();

// ── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', version: '0.1.0', timestamp: new Date().toISOString() });
});

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/projects', projectsRouter);
app.use('/snapshots', snapshotsRouter);
app.use('/history', historyRouter);
app.use('/integrations', integrationsRouter);

// ── 404 handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

export default app;
