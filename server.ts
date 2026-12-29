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
const DEFAULT_CONTACT_EMAIL = 'lukaprogramming00@gmail.com';
const DATA_DIR = path.resolve(__dirname, 'data');
const SUBMISSIONS_FILE = path.resolve(DATA_DIR, 'contact-submissions.jsonl');

const rateBuckets = new Map<string, number[]>();

const checkRateLimit = (key: string, maxRequests: number, windowMs: number): boolean => {
  const now = Date.now();
  const cutoff = now - windowMs;
  const recent = (rateBuckets.get(key) ?? []).filter((ts) => ts > cutoff);
  if (recent.length >= maxRequests) {
    rateBuckets.set(key, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(key, recent);
  if (rateBuckets.size > 500) {
    for (const [bucketKey, timestamps] of rateBuckets.entries()) {
      const alive = timestamps.filter((ts) => ts > cutoff);
      if (alive.length === 0) rateBuckets.delete(bucketKey);
      else rateBuckets.set(bucketKey, alive);
    }
  }
  return true;
};

const stripHeaderBreaks = (value: string): string => value.replace(/[\r\n]+/g, ' ').trim();

const persistSubmissionBackup = (entry: ContactSubmission): boolean => {
  try {
    if (!SUBMISSIONS_FILE.startsWith(DATA_DIR + path.sep)) return false;
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.appendFileSync(SUBMISSIONS_FILE, `${JSON.stringify(entry)}\n`, 'utf-8');
    return true;
  } catch (err) {
    console.error('[api/contact] Backup write failed:', err instanceof Error ? err.message : err);
    return false;
  }
};

const FROM_ADDRESS_REGEX = /^(?:[^<>\r\n]+\s*<[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>|[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+)$/;

const resolveSenderEmail = (): string => {
  const raw = stripHeaderBreaks(process.env.CONTACT_FROM_EMAIL || '');
  if (raw && FROM_ADDRESS_REGEX.test(raw)) {
    return raw;
  }
  return 'Portfolio <onboarding@resend.dev>';
};

const sendContactEmailViaResend = async (
  entry: ContactSubmission
): Promise<{ sent: boolean; status?: number }> => {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return { sent: false };

  const rawTo = stripHeaderBreaks(process.env.CONTACT_TO_EMAIL || '');
  const toEmail = rawTo && EMAIL_REGEX.test(rawTo) ? rawTo : DEFAULT_CONTACT_EMAIL;
  const fromEmail = resolveSenderEmail();
  const safeName = stripHeaderBreaks(entry.name);
  const safeEmail = stripHeaderBreaks(entry.email);

  const postEmail = (sender: string) =>
    fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: sender,
        to: [toEmail],
        reply_to: safeEmail,
        subject: `Portfolio inquiry from ${safeName}`,
        text: `Name: ${safeName}\nEmail: ${safeEmail}\nSent: ${entry.createdAt}\n\n${entry.message}`,
      }),
    });

  let response = await postEmail(fromEmail);
  if (!response.ok && (response.status === 403 || response.status === 422) && fromEmail !== 'Portfolio <onboarding@resend.dev>') {
    response = await postEmail('Portfolio <onboarding@resend.dev>');
  }

  if (!response.ok) {
    console.error(`[api/contact] Resend rejected delivery with status ${response.status}`);
    return { sent: false, status: response.status };
  }
  return { sent: true };
};

const getGeminiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: 12000,
    },
  });
};

const extractErrorInfo = (err: unknown): { status: number; message: string } => {
  const maybeErr = err as { status?: number; code?: number; message?: string };
  const status = Number(maybeErr?.status ?? maybeErr?.code ?? 500);
  const rawMessage = String(maybeErr?.message ?? '');

  if (status === 400 && /API_KEY_INVALID|api key/i.test(rawMessage)) {
    return {
      status: 503,
      message:
        'Live AI chat is temporarily offline. Use the quick buttons below or email Luka directly.',
    };
  }
  if (status === 403 || /PERMISSION_DENIED/i.test(rawMessage)) {
    return {
      status: 503,
      message:
        'Live AI chat is temporarily unavailable. Use the quick buttons below or email Luka directly.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
    return {
      status: 429,
      message: 'Too many messages right now. Please try again in a moment.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 502,
    message:
      'Unable to reach Nugzari right now. Use the quick buttons below or email Luka directly.',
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

  const attemptModel = async (model: string, timeoutMs: number): Promise<string> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(new Error(`Gemini timeout (${model})`)),
      timeoutMs
    );
    try {
      const interaction = await Promise.race([
        ai.interactions.create(
          {
            model,
            input: inputPayload,
            system_instruction: buildNugzariSystemInstruction(),
            store: false,
          },
          { signal: controller.signal }
        ),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`GEMINI_HARD_TIMEOUT_${model}`)), timeoutMs + 500)
        ),
      ]);
      const reply = interaction.output_text?.trim();
      if (!reply) {
        throw new Error(`Empty response from ${model}`);
      }
      return reply;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  try {
    return await attemptModel('gemini-3.5-flash-lite', 12000);
  } catch (err) {
    const status = Number((err as { status?: number })?.status ?? 0);
    // Auth / quota / bad-request errors should fail immediately instead of retrying another model
    if (status === 400 || status === 401 || status === 403 || status === 429) {
      throw err;
    }
    console.warn('[api/chat] Primary model failed, retrying with gemini-helium:', err instanceof Error ? err.message : err);
    return await attemptModel('gemini-helium', 15000);
  }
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
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`chat:${clientIp}`, 20, 5 * 60 * 1000)) {
      res.status(429).json({
        error: 'Too many messages right now. Please wait a minute and try again.',
      });
      return;
    }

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
          'Live AI chat is offline right now. Use the quick buttons below or email Luka directly.',
        code: 'CHAT_OFFLINE',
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
      const errMsg = err instanceof Error ? err.message : String(err);
      const errStatus = Number((err as { status?: number })?.status ?? 0);
      console.error('[api/chat] Gemini error:', errStatus || 'no-status', errMsg.slice(0, 200));
      const info = extractErrorInfo(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  app.post('/api/contact', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`contact:${clientIp}`, 5, 15 * 60 * 1000)) {
      res.status(429).json({
        error: 'Too many submissions. Please wait a few minutes or email Luka directly.',
      });
      return;
    }

    const name = stripHeaderBreaks(typeof req.body?.name === 'string' ? req.body.name : '');
    const email = stripHeaderBreaks(typeof req.body?.email === 'string' ? req.body.email : '');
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

    const hasEmailProvider = Boolean(process.env.RESEND_API_KEY?.trim());
    if (hasEmailProvider) {
      try {
        const result = await sendContactEmailViaResend(entry);
        if (!result.sent) {
          persistSubmissionBackup(entry);
          res.status(502).json({
            error:
              'Could not deliver your email right now. Please use the direct email link above.',
          });
          return;
        }
        res.status(201).json({ ok: true, id: entry.id, delivered: true });
        return;
      } catch (err) {
        console.error('[api/contact] Email send failed:', err instanceof Error ? err.message : err);
        persistSubmissionBackup(entry);
        res.status(502).json({
          error:
            'Could not deliver your email right now. Please use the direct email link above.',
        });
        return;
      }
    }

    const savedToDisk = persistSubmissionBackup(entry);
    res.status(201).json({ ok: true, id: entry.id, delivered: false, saved: savedToDisk });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    const indexPath = path.join(distPath, 'index.html');
    const appUrl = process.env.APP_URL?.trim().replace(/\/+$/, '');
    const cachedHtml = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf-8') : null;
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.method !== 'GET') {
        next();
        return;
      }
      if (!cachedHtml) {
        res.status(503).send('Application build not found.');
        return;
      }
      if (appUrl) {
        const canonical = `${appUrl}/`;
        const ogImage = `${appUrl}/assets/og-preview.jpg`;
        const html = cachedHtml
          .replace('<link rel="canonical" href="/" />', `<link rel="canonical" href="${canonical}" />`)
          .replace(
            '<meta property="og:image" content="/assets/og-preview.jpg" />',
            `<meta property="og:url" content="${canonical}" />\n  <meta property="og:image" content="${ogImage}" />`
          )
          .replace(
            '<meta name="twitter:image" content="/assets/og-preview.jpg" />',
            `<meta name="twitter:image" content="${ogImage}" />`
          );
        res.type('html').send(html);
        return;
      }
      res.sendFile(indexPath);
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
