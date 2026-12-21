import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { buildNugzariSystemInstruction } from './src/data/portfolioData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

interface HistoryTurn {
  role: 'user' | 'model';
  text: string;
}

interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

const recentSubmissions: ContactSubmission[] = [];
const MAX_SUBMISSIONS = 100;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getGeminiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

const extractErrorInfo = (err: unknown): { status: number; message: string } => {
  const maybeErr = err as { status?: number; code?: number; message?: string };
  const status = Number(maybeErr?.status ?? maybeErr?.code ?? 500);
  const rawMessage = String(maybeErr?.message ?? '');

  if (status === 400 && /API_KEY_INVALID|api key/i.test(rawMessage)) {
    return {
      status: 400,
      message: 'The configured Gemini API key appears invalid. Please check it in Settings > Secrets.',
    };
  }
  if (status === 403 || /PERMISSION_DENIED/i.test(rawMessage)) {
    return {
      status: 403,
      message: 'Gemini API access was denied. Please check your API key in Settings > Secrets.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
    return {
      status: 429,
      message: 'Nugzari hit a temporary rate limit. Please try again shortly.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: 'Unable to reach Nugzari right now. Please try again in a moment.',
  };
};

const runGeminiChat = async (
  ai: GoogleGenAI,
  message: string,
  history: HistoryTurn[]
): Promise<string> => {
  const inputSteps: Array<
    | { type: 'user_input'; content: Array<{ type: 'text'; text: string }> }
    | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> }
  > = [];

  for (const turn of history) {
    if (turn.role === 'user') {
      inputSteps.push({ type: 'user_input', content: [{ type: 'text', text: turn.text }] });
    } else {
      inputSteps.push({ type: 'model_output', content: [{ type: 'text', text: turn.text }] });
    }
  }
  inputSteps.push({ type: 'user_input', content: [{ type: 'text', text: message }] });

  const inputPayload = inputSteps.length === 1 ? message : inputSteps;

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputPayload,
        system_instruction: buildNugzariSystemInstruction(),
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        throw new Error('Empty response from Gemini');
      }
      return reply;
    } catch (err) {
      lastError = err;
      const maybeStatus = Number((err as { status?: number })?.status ?? 500);
      if (attempt === 0 && (maybeStatus >= 500 || !maybeStatus)) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
};

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.post('/api/chat', async (req, res) => {
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!rawMessage) {
      res.status(400).json({ error: 'Please enter a message.' });
      return;
    }
    if (rawMessage.length > 1000) {
      res.status(400).json({ error: 'Message is too long (max 1000 characters).' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Live AI chat is not configured yet. Add GEMINI_API_KEY in Settings > Secrets, or use the quick info buttons below.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const history: HistoryTurn[] = rawHistory
      .filter(
        (item: unknown): item is HistoryTurn =>
          typeof item === 'object' &&
          item !== null &&
          ((item as HistoryTurn).role === 'user' || (item as HistoryTurn).role === 'model') &&
          typeof (item as HistoryTurn).text === 'string' &&
          (item as HistoryTurn).text.trim().length > 0
      )
      .slice(-6)
      .map((item: HistoryTurn) => ({
        role: item.role,
        text: item.text.trim().slice(0, 800),
      }));

    try {
      const reply = await runGeminiChat(ai, rawMessage, history);
      res.json({ reply });
    } catch (err) {
      console.error('[api/chat] Gemini error:', err instanceof Error ? err.message : err);
      const info = extractErrorInfo(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  app.post('/api/contact', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Please enter your name (2–80 characters).' });
      return;
    }
    if (!EMAIL_REGEX.test(email) || email.length > 120) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 10 || message.length > 2000) {
      res.status(400).json({ error: 'Please enter a message (10–2000 characters).' });
      return;
    }

    const entry: ContactSubmission = {
      id: `msg_${Date.now().toString(36)}`,
      name,
      email,
      message,
      createdAt: new Date().toISOString(),
    };
    recentSubmissions.push(entry);
    if (recentSubmissions.length > MAX_SUBMISSIONS) {
      recentSubmissions.shift();
    }

    res.status(201).json({ ok: true, id: entry.id });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    const indexPath = path.join(distPath, 'index.html');
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.method !== 'GET') {
        next();
        return;
      }
      if (fs.existsSync(indexPath)) {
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
