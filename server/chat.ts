import { GoogleGenAI } from '@google/genai';
import { buildNugzariSystemInstruction } from '../src/data/portfolioData.js';
import {
  SlidingWindowRateLimiter,
  buildRateLimitHeaders,
} from './rateLimit.js';

export interface ApiResult<T = Record<string, unknown>> {
  status: number;
  body: T;
  headers?: Record<string, string>;
}

interface HistoryTurn {
  role: 'user' | 'model';
  text: string;
}

const DEFAULT_MODEL = 'gemini-helium';
const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_TURNS = 6;
const MAX_HISTORY_TEXT_LENGTH = 800;
const REQUEST_TIMEOUT_MS = 20_000;

export const chatRateLimiter = new SlidingWindowRateLimiter({
  limit: 12,
  windowMs: 60_000,
});

const getGeminiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

const withTimeout = async <T>(promise: Promise<T>, timeoutMs: number): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          const timeoutErr = new Error('Gemini request timed out') as Error & { status?: number };
          timeoutErr.status = 504;
          reject(timeoutErr);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
};

const extractErrorInfo = (err: unknown): { status: number; message: string; code?: string } => {
  const maybeErr = err as { status?: number; code?: number; message?: string };
  const status = Number(maybeErr?.status ?? maybeErr?.code ?? 500);
  const rawMessage = String(maybeErr?.message ?? '');

  if (status === 504 || /timed out/i.test(rawMessage)) {
    return {
      status: 504,
      message: 'Nugzari took too long to respond. Please try again in a moment.',
      code: 'TIMEOUT',
    };
  }
  if (status === 400 && /API_KEY_INVALID|api key/i.test(rawMessage)) {
    return {
      status: 503,
      message:
        'Live AI chat is temporarily misconfigured. Please use the quick info buttons below or contact Luka directly.',
      code: 'INVALID_API_KEY',
    };
  }
  if (status === 403 || /PERMISSION_DENIED/i.test(rawMessage)) {
    return {
      status: 503,
      message:
        'Live AI chat is currently unavailable. Please use the quick info buttons below or contact Luka directly.',
      code: 'ACCESS_DENIED',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
    return {
      status: 429,
      message: 'Nugzari hit a temporary rate limit. Please try again shortly.',
      code: 'RATE_LIMITED',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: 'Unable to reach Nugzari right now. Please try again in a moment.',
    code: 'UPSTREAM_ERROR',
  };
};

const sanitizeHistory = (rawHistory: unknown): HistoryTurn[] => {
  if (!Array.isArray(rawHistory)) return [];
  return rawHistory
    .filter(
      (item: unknown): item is HistoryTurn =>
        typeof item === 'object' &&
        item !== null &&
        ((item as HistoryTurn).role === 'user' || (item as HistoryTurn).role === 'model') &&
        typeof (item as HistoryTurn).text === 'string' &&
        (item as HistoryTurn).text.trim().length > 0
    )
    .slice(-MAX_HISTORY_TURNS)
    .map((item) => ({
      role: item.role,
      text: item.text.trim().slice(0, MAX_HISTORY_TEXT_LENGTH),
    }));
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
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          model,
          input: inputPayload,
          system_instruction: buildNugzariSystemInstruction(),
          generation_config: { thinking_level: 'low' },
          store: false,
        }),
        REQUEST_TIMEOUT_MS
      );

      const reply = interaction.output_text?.trim();
      if (!reply) {
        throw new Error('Empty response from Gemini');
      }
      return reply;
    } catch (err) {
      lastError = err;
      const maybeStatus = Number((err as { status?: number })?.status ?? 500);
      if (attempt === 0 && maybeStatus >= 500 && maybeStatus !== 504) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
};

export const handleChatRequest = async (
  payload: unknown,
  clientIp: string
): Promise<ApiResult> => {
  const rate = chatRateLimiter.consume(clientIp);
  const rateHeaders = buildRateLimitHeaders(rate);

  if (!rate.allowed) {
    return {
      status: 429,
      headers: rateHeaders,
      body: {
        error: `Too many requests. Please wait ${rate.retryAfterSeconds}s and try again.`,
        code: 'RATE_LIMITED',
      },
    };
  }

  const body = typeof payload === 'object' && payload !== null ? (payload as Record<string, unknown>) : {};
  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

  if (!rawMessage) {
    return {
      status: 400,
      headers: rateHeaders,
      body: { error: 'Please enter a message.', code: 'INVALID_INPUT' },
    };
  }
  if (rawMessage.length > MAX_MESSAGE_LENGTH) {
    return {
      status: 400,
      headers: rateHeaders,
      body: {
        error: `Message is too long (max ${MAX_MESSAGE_LENGTH} characters).`,
        code: 'INVALID_INPUT',
      },
    };
  }

  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      headers: rateHeaders,
      body: {
        error:
          'Live AI chat is not configured on this deployment yet. Use the quick info buttons below or contact Luka directly.',
        code: 'MISSING_API_KEY',
      },
    };
  }

  const history = sanitizeHistory(body.history);

  try {
    const reply = await runGeminiChat(ai, rawMessage, history);
    return {
      status: 200,
      headers: rateHeaders,
      body: { reply },
    };
  } catch (err) {
    console.error('[api/chat] Gemini error:', err instanceof Error ? err.message : err);
    const info = extractErrorInfo(err);
    return {
      status: info.status,
      headers: rateHeaders,
      body: { error: info.message, code: info.code },
    };
  }
};
