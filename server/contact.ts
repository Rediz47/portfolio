import { PROFILE } from '../src/data/portfolioData.js';
import type { ApiResult } from './chat.js';
import {
  SlidingWindowRateLimiter,
  buildRateLimitHeaders,
} from './rateLimit.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DELIVERY_TIMEOUT_MS = 10_000;
const DEFAULT_RESEND_FROM = 'Portfolio Contact <onboarding@resend.dev>';

export const contactRateLimiter = new SlidingWindowRateLimiter({
  limit: 5,
  windowMs: 10 * 60_000,
});

const stripHeaderNewlines = (value: string): string =>
  value.replace(/[\r\n]+/g, ' ').trim();

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const isAllowedWebhookUrl = (rawUrl: string): boolean => {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

interface ContactPayload {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

const sendViaResend = async (
  apiKey: string,
  entry: ContactPayload
): Promise<void> => {
  const toEmail = stripHeaderNewlines(process.env.CONTACT_TO_EMAIL?.trim() || PROFILE.email);
  const fromEmail = stripHeaderNewlines(
    process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_RESEND_FROM
  );
  const subject = `Portfolio inquiry from ${stripHeaderNewlines(entry.name)}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DELIVERY_TIMEOUT_MS);

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: stripHeaderNewlines(entry.email),
        subject,
        text: `Name: ${entry.name}\nEmail: ${entry.email}\nDate: ${entry.createdAt}\nID: ${entry.id}\n\n${entry.message}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif; color: #0f172a; line-height: 1.6;">
            <h2 style="margin: 0 0 12px;">New Portfolio Inquiry</h2>
            <p style="margin: 0 0 4px;"><strong>Name:</strong> ${escapeHtml(entry.name)}</p>
            <p style="margin: 0 0 4px;"><strong>Email:</strong> <a href="mailto:${escapeHtml(entry.email)}">${escapeHtml(entry.email)}</a></p>
            <p style="margin: 0 0 16px; color: #64748b; font-size: 12px;">ID: ${escapeHtml(entry.id)} · ${escapeHtml(entry.createdAt)}</p>
            <div style="padding: 16px; border-radius: 12px; background: #f1f5f9; white-space: pre-wrap;">${escapeHtml(entry.message)}</div>
          </div>
        `,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`Resend HTTP ${response.status}: ${errorText.slice(0, 200)}`);
    }
  } finally {
    clearTimeout(timeout);
  }
};

const sendViaWebhook = async (
  webhookUrl: string,
  entry: ContactPayload
): Promise<void> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DELIVERY_TIMEOUT_MS);

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Webhook HTTP ${response.status}`);
    }
  } finally {
    clearTimeout(timeout);
  }
};

export const handleContactRequest = async (
  payload: unknown,
  clientIp: string
): Promise<ApiResult> => {
  const rate = contactRateLimiter.consume(clientIp);
  const rateHeaders = buildRateLimitHeaders(rate);

  if (!rate.allowed) {
    return {
      status: 429,
      headers: rateHeaders,
      body: {
        error: `Too many messages sent. Please wait ${rate.retryAfterSeconds}s or email Luka directly.`,
        code: 'RATE_LIMITED',
      },
    };
  }

  const body = typeof payload === 'object' && payload !== null ? (payload as Record<string, unknown>) : {};

  // Honeypot trap: silently accept bot submissions without delivering or leaking detection.
  const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
  if (honeypot.length > 0) {
    return {
      status: 202,
      headers: rateHeaders,
      body: { ok: true, id: `msg_${Date.now().toString(36)}` },
    };
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 80) {
    return {
      status: 400,
      headers: rateHeaders,
      body: { error: 'Please enter your name (2–80 characters).', code: 'INVALID_INPUT' },
    };
  }
  if (!EMAIL_REGEX.test(email) || email.length > 120) {
    return {
      status: 400,
      headers: rateHeaders,
      body: { error: 'Please enter a valid email address.', code: 'INVALID_INPUT' },
    };
  }
  if (message.length < 10 || message.length > 2000) {
    return {
      status: 400,
      headers: rateHeaders,
      body: { error: 'Please enter a message (10–2000 characters).', code: 'INVALID_INPUT' },
    };
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
  const hasValidWebhook = Boolean(webhookUrl && isAllowedWebhookUrl(webhookUrl));

  if (!resendApiKey && !hasValidWebhook) {
    if (webhookUrl && !hasValidWebhook) {
      console.error('[api/contact] CONTACT_WEBHOOK_URL must use https://');
    }
    return {
      status: 503,
      headers: rateHeaders,
      body: {
        error:
          'Direct form delivery is not configured yet. Please send your message via your email app below.',
        code: 'CONTACT_NOT_CONFIGURED',
      },
    };
  }

  const entry: ContactPayload = {
    id: `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    email,
    message,
    createdAt: new Date().toISOString(),
  };

  try {
    if (resendApiKey) {
      await sendViaResend(resendApiKey, entry);
    } else if (webhookUrl) {
      await sendViaWebhook(webhookUrl, entry);
    }
    return {
      status: 201,
      headers: rateHeaders,
      body: { ok: true, id: entry.id },
    };
  } catch (err) {
    console.error('[api/contact] Delivery error:', err instanceof Error ? err.message : err);
    return {
      status: 502,
      headers: rateHeaders,
      body: {
        error:
          'Could not deliver your message right now. Please try sending it directly via your email app below.',
        code: 'DELIVERY_FAILED',
      },
    };
  }
};
