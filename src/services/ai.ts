import type { ChatMessage } from '../types';
import { PROFILE, PROJECTS_DATA, SKILLS } from '../data/portfolioData';

export interface ChatAPIResult {
  ok: boolean;
  reply?: string;
  error?: string;
  code?: string;
}

export const generateAIResponse = async (
  userMessage: string,
  history: ChatMessage[]
): Promise<ChatAPIResult> => {
  const cleanHistory = history
    .filter((msg) => msg.id !== 'welcome' && !msg.isError && !msg.isOfflineInfo && msg.text.trim())
    .slice(-6)
    .map((msg) => ({
      role: msg.role,
      text: msg.text.trim(),
    }));

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 28000);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: userMessage,
        history: cleanHistory,
      }),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => ({}))) as {
      reply?: string;
      error?: string;
      code?: string;
    };

    if (!response.ok || !data.reply) {
      return {
        ok: false,
        error:
          data.error ||
          'Nugzari is currently unavailable. Please try again in a moment or email Luka directly.',
        code: data.code,
      };
    }

    return { ok: true, reply: data.reply };
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      error: isTimeout
        ? 'The assistant took too long to respond. Try again or use the quick buttons below.'
        : 'Could not reach the server. Please check your connection or email Luka directly at ' +
          PROFILE.email +
          '.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
};

export const getQuickPortfolioInfo = (topic: 'skills' | 'projects' | 'contact'): string => {
  if (topic === 'skills') {
    return `Skills snapshot: ${SKILLS.map((s) => `${s.name} (${s.level})`).join(', ')}.`;
  }
  if (topic === 'projects') {
    return PROJECTS_DATA.map((p) =>
      p.liveUrl ? `${p.title} (${p.year}) — ${p.liveUrl}` : `${p.title} (${p.year})`
    ).join('\n');
  }
  return `Email: ${PROFILE.email}\nGitHub: ${PROFILE.githubUrl}\nLinkedIn: ${PROFILE.linkedinUrl}\nStatus: ${PROFILE.availability}`;
};
