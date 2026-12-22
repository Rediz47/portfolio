import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { handleChatRequest } from './server/chat.js';
import { handleContactRequest } from './server/contact.js';
import { SECURITY_HEADERS } from './server/http.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local .env if present (production hosts inject env vars directly)
const projectRoot =
  path.basename(__dirname) === 'dist-server' ? path.resolve(__dirname, '..') : __dirname;
const envPath = path.join(projectRoot, '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(envPath);
  } catch {
    // Ignore malformed optional .env
  }
}

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const isProd =
  process.env.NODE_ENV === 'production' ||
  (process.env.NODE_ENV !== 'development' && path.basename(__dirname) === 'dist-server');

const applyResult = (
  res: express.Response,
  result: { status: number; body: Record<string, unknown>; headers?: Record<string, string> }
) => {
  res.setHeader('Cache-Control', 'no-store');
  if (result.headers) {
    for (const [key, value] of Object.entries(result.headers)) {
      res.setHeader(key, value);
    }
  }
  res.status(result.status).json(result.body);
};

async function createServer() {
  const app = express();
  app.disable('x-powered-by');

  const trustProxyRaw = process.env.TRUST_PROXY?.trim();
  if (trustProxyRaw) {
    const numericProxy = Number(trustProxyRaw);
    app.set('trust proxy', Number.isFinite(numericProxy) ? numericProxy : trustProxyRaw);
  }

  app.use((_req, res, next) => {
    for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
      res.setHeader(key, value);
    }
    next();
  });

  app.use('/api', express.json({ limit: '64kb' }));

  app.use(
    '/api',
    (err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
      if (!err || typeof err !== 'object') {
        next();
        return;
      }
      const maybeErr = err as { type?: string; status?: number };
      if (maybeErr.type === 'entity.too.large') {
        res.status(413).json({ error: 'Request payload too large.', code: 'PAYLOAD_TOO_LARGE' });
        return;
      }
      if (maybeErr.status === 400 && maybeErr.type === 'entity.parse.failed') {
        res.status(400).json({ error: 'Invalid JSON request body.', code: 'INVALID_JSON' });
        return;
      }
      next(err);
    }
  );

  app.post('/api/chat', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const result = await handleChatRequest(req.body, clientIp);
    applyResult(res, result);
  });

  app.post('/api/contact', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const result = await handleContactRequest(req.body, clientIp);
    applyResult(res, result);
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.', code: 'NOT_FOUND' });
  });

  if (isProd) {
    const distPath =
      path.basename(__dirname) === 'dist-server'
        ? path.resolve(__dirname, '..', 'dist')
        : path.resolve(__dirname, 'dist');
    const indexPath = path.join(distPath, 'index.html');
    app.use(express.static(distPath, { maxAge: '1h', index: false }));
    app.use((req, res, next) => {
      if (req.method !== 'GET') {
        next();
        return;
      }
      if (fs.existsSync(indexPath)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexPath);
      } else {
        res.status(503).send('Application build not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
