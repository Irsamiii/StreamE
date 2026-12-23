import express from 'express';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { apiRoutes } from './routes/api-routes.js';
export function createApp({ repository, worker }) {
  const app = express(); app.disable('x-powered-by'); app.use(express.json({ limit:'100kb' }));
  app.use('/api', apiRoutes(repository, worker));
  const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  app.use(express.static(projectRoot, { index:'index.html' }));
  app.use((error, req, res, next) => { console.error(error); res.status(500).json({ error:error.message || 'Internal server error' }); });
  return app;
}
