import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, LoaderCircle, MessageSquare, Send, X } from 'lucide-react';
import { generateAIResponse, getQuickPortfolioInfo } from '../services/ai';
import { useLanguage } from '../context/LanguageContext';
import { useModalAccessibility } from '../hooks/useModalAccessibility';
import type { ChatMessage } from '../types';
import { CHATBOT_AVATAR } from '../utils/projectImages';

const isSafeHref = (href: string): boolean => {
  const normalized = href.trim().toLowerCase();
  return (
    normalized.startsWith('https://') ||
    normalized.startsWith('http://') ||
    normalized.startsWith('mailto:')
  );
};

const renderTextWithLinks = (text: string): React.ReactNode[] => {
  const markdownLinkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  const plainLinkRegex = /(https?:\/\/[^\s]+|www\.[^\s]+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi;

  const linkifyPlain = (segment: string, keyPrefix: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    for (const match of segment.matchAll(plainLinkRegex)) {
      const start = match.index ?? 0;
      const rawValue = match[0];
      const value = rawValue.replace(/[.,;!?)]+$/, '');
      const trailing = rawValue.slice(value.length);

      if (start > lastIndex) {
        parts.push(segment.slice(lastIndex, start));
      }

      const isEmail = value.includes('@') && !value.startsWith('http') && !value.startsWith('www.');
      const href = isEmail
        ? `mailto:${value}`
        : value.startsWith('http')
          ? value
          : `https://${value}`;

      if (isSafeHref(href)) {
        parts.push(
          <a
            key={`${keyPrefix}-${start}-${value}`}
            href={href}
            target={isEmail ? undefined : '_blank'}
            rel={isEmail ? undefined : 'noopener noreferrer'}
            className="text-primary underline underline-offset-2 hover:text-slate-900 dark:hover:text-white transition-colors break-all"
          >
            {value}
          </a>
        );
      } else {
        parts.push(value);
      }

      if (trailing) parts.push(trailing);
      lastIndex = start + rawValue.length;
    }

    if (lastIndex < segment.length) {
      parts.push(segment.slice(lastIndex));
    }
    return parts;
  };

  const result: React.ReactNode[] = [];
  let cursor = 0;

  for (const mdMatch of text.matchAll(markdownLinkRegex)) {
    const start = mdMatch.index ?? 0;
    const full = mdMatch[0];
    const label = mdMatch[1];
    const url = mdMatch[2];

    if (start > cursor) {
      result.push(...linkifyPlain(text.slice(cursor, start), `plain-${start}`));
    }

    if (isSafeHref(url)) {
      result.push(
        <a
          key={`md-${start}-${url}`}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline underline-offset-2 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          {label}
        </a>
      );
    } else {
      result.push(label);
    }
    cursor = start + full.length;
  }

  if (cursor < text.length) {
    result.push(...linkifyPlain(text.slice(cursor), 'plain-tail'));
  }
  return result;
};

const Chatbot: React.FC = () => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [avatarPreviewOpen, setAvatarPreviewOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: t.chat.welcome,
      timestamp: new Date(),
    },
  ]);
  const [isThinking, setIsThinking] = useState(false);
  const [typingMessageId, setTypingMessageId] = useState<string | null>(null);
  const [typingText, setTypingText] = useState('');
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const avatarDialogRef = useRef<HTMLDivElement | null>(null);
  const avatarCloseButtonRef = useRef<HTMLButtonElement | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const chatToggleRef = useRef<HTMLButtonElement | null>(null);
  const typingTimeoutRef = useRef<number | null>(null);

  useModalAccessibility({
    isOpen: avatarPreviewOpen,
    onClose: () => setAvatarPreviewOpen(false),
    containerRef: avatarDialogRef,
    initialFocusRef: avatarCloseButtonRef,
  });

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el || !isOpen) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, isOpen, typingText]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current !== null) {
        window.clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen || avatarPreviewOpen) return;
    const focusTimer = window.requestAnimationFrame(() => chatInputRef.current?.focus());
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        window.requestAnimationFrame(() => chatToggleRef.current?.focus());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, avatarPreviewOpen]);

  const typeOutMessage = useCallback((fullText: string, messageId: string) => {
    if (typingTimeoutRef.current !== null) {
      window.clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    setTypingMessageId(messageId);
    setTypingText('');
    let index = 0;
    const chunkSize = fullText.length > 180 ? 4 : fullText.length > 80 ? 2 : 1;

    const tick = () => {
      if (index < fullText.length) {
        index = Math.min(index + chunkSize, fullText.length);
        const nextSlice = fullText.slice(0, index);
        setTypingText(nextSlice);
        setMessages((prev) =>
          prev.map((msg) => (msg.id === messageId ? { ...msg, text: nextSlice } : msg))
        );
        typingTimeoutRef.current = window.setTimeout(tick, 14);
      } else {
        setTypingMessageId(null);
        setTypingText('');
        typingTimeoutRef.current = null;
      }
    };
    tick();
  }, []);

  const showQuickInfo = (topic: 'skills' | 'projects' | 'contact') => {
    const labelMap = {
      skills: t.chat.quickSkills,
      projects: t.chat.quickProjects,
      contact: t.chat.quickContact,
    };
    const infoMessage: ChatMessage = {
      id: `info-${Date.now()}`,
      role: 'model',
      text: `${labelMap[topic]}\n${getQuickPortfolioInfo(topic)}`,
      timestamp: new Date(),
      isOfflineInfo: true,
    };
    setMessages((prev) => [...prev, infoMessage]);
  };

  const handleSend = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isThinking) return;

    const historySnapshot = messages;
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsThinking(true);

    const result = await generateAIResponse(trimmed, historySnapshot);
    setIsThinking(false);

    if (!result.ok || !result.reply) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: result.error || 'Unable to reach Nugzari right now. Please try again later.',
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
      return;
    }

    const botMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: '',
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, botMessage]);
    typeOutMessage(result.reply, botMessage.id);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void handleSend(inputValue);
  };

  const lastMessage = messages[messages.length - 1];

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      {/* Avatar Preview Modal */}
      <AnimatePresence>
        {avatarPreviewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-slate-900/65 dark:bg-black/75 backdrop-blur-sm"
              onClick={() => setAvatarPreviewOpen(false)}
            />
            <motion.div
              ref={avatarDialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Nugzari assistant avatar preview"
              initial={{ opacity: 0, scale: 0.92, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 8 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="relative"
            >
              <button
                ref={avatarCloseButtonRef}
                type="button"
                onClick={() => setAvatarPreviewOpen(false)}
                className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-white text-slate-900 border border-slate-200 hover:bg-slate-100 dark:bg-zinc-900 dark:border-white/15 dark:text-white dark:hover:bg-zinc-800 flex items-center justify-center transition-colors shadow-lg"
                title="Close"
                aria-label="Close avatar preview"
              >
                <X size={18} />
              </button>
              <img
                src={CHATBOT_AVATAR}
                alt="Nugzari assistant avatar"
                className="w-56 h-56 sm:w-72 sm:h-72 object-cover rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Nugzari AI Assistant"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'bottom right' }}
            className="relative mb-3 sm:mb-4 w-[calc(100vw-2rem)] max-w-[400px] h-[min(540px,calc(100dvh-6.5rem))] bg-[#e5e9f0]/97 dark:bg-zinc-950/92 backdrop-blur-md border border-slate-400/35 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-gradient-to-r from-[#d8dee8] to-[#e5e9f0] dark:from-zinc-900 dark:to-black border-b border-slate-400/25 dark:border-white/10 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setAvatarPreviewOpen(true)}
                  className="w-9 h-9 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 overflow-hidden shrink-0"
                  title="View avatar"
                  aria-label="Preview Nugzari avatar"
                >
                  <img
                    src={CHATBOT_AVATAR}
                    alt="Chatbot"
                    className="w-7 h-7 object-cover rounded-full"
                  />
                </button>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm tracking-wide truncate">
                    Nugzari
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                    {t.chat.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors rounded-full shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4"
            >
              {messages.map((msg) => {
                const displayText = msg.id === 'welcome' ? t.chat.welcome : msg.text;
                return (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm break-words ${
                        msg.role === 'user'
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-black rounded-br-sm'
                          : msg.isError
                            ? 'bg-amber-50 text-amber-900 border border-amber-300 dark:bg-amber-500/10 dark:text-amber-200 dark:border-amber-500/25 rounded-bl-sm'
                            : 'bg-[#d8dee8]/90 text-slate-900 border border-slate-400/25 dark:bg-zinc-900 dark:text-zinc-100 dark:border-white/10 rounded-bl-sm'
                      }`}
                    >
                      {msg.isError && (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-amber-800 dark:text-amber-300 mb-1">
                          <AlertCircle size={13} />
                          {t.chat.unavailable}
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">
                        {renderTextWithLinks(displayText)}
                        {typingMessageId === msg.id && (
                          <span className="inline-block w-2 h-4 bg-primary ml-1 animate-pulse align-middle" />
                        )}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Show quick AI prompts initially */}
              {!isThinking &&
                messages.length < 4 &&
                lastMessage.role === 'model' &&
                !lastMessage.isError && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {t.chat.quickPrompts.map((prompt, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => void handleSend(prompt)}
                        className="text-xs bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 dark:bg-zinc-800/90 dark:hover:bg-zinc-700 dark:border-white/10 dark:text-zinc-200 py-2 px-3 rounded-full transition-colors text-left"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}

              {/* Offer explicit instant portfolio info buttons if the live AI endpoint returned an error */}
              {!isThinking && lastMessage.isError && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => showQuickInfo('skills')}
                    className="text-xs bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:border-white/10 dark:text-zinc-200 py-1.5 px-3 rounded-full transition-colors"
                  >
                    {t.chat.quickSkills}
                  </button>
                  <button
                    type="button"
                    onClick={() => showQuickInfo('projects')}
                    className="text-xs bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:border-white/10 dark:text-zinc-200 py-1.5 px-3 rounded-full transition-colors"
                  >
                    {t.chat.quickProjects}
                  </button>
                  <button
                    type="button"
                    onClick={() => showQuickInfo('contact')}
                    className="text-xs bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:border-white/10 dark:text-zinc-200 py-1.5 px-3 rounded-full transition-colors"
                  >
                    {t.chat.quickContact}
                  </button>
                </div>
              )}

              {isThinking && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 dark:bg-zinc-900 rounded-2xl rounded-bl-sm px-4 py-3 border border-slate-200 dark:border-white/10 flex items-center gap-3">
                    <LoaderCircle className="animate-spin text-primary" size={16} />
                    <span className="text-xs text-slate-600 dark:text-zinc-400 font-medium tracking-wide">
                      {t.chat.thinking}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-slate-400/25 dark:border-white/10 bg-[#d8dee8]/85 dark:bg-zinc-900/60 shrink-0">
              <form onSubmit={handleSubmit} className="flex gap-2 relative items-center">
                <input
                  ref={chatInputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  maxLength={1000}
                  placeholder={t.chat.placeholder}
                  className="flex-1 min-w-0 bg-[#e3e8f0] dark:bg-black/50 border border-slate-400/35 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary transition-colors placeholder:text-slate-500 dark:placeholder:text-zinc-500 h-11"
                />
                <button
                  type="submit"
                  disabled={isThinking || !inputValue.trim()}
                  aria-label="Send message"
                  className="w-11 h-11 shrink-0 flex items-center justify-center bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={18} fill="currentColor" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        ref={chatToggleRef}
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close Nugzari chat' : 'Open Nugzari chat'}
        aria-expanded={isOpen}
        className="group relative w-14 h-14 sm:w-16 sm:h-16 bg-slate-900 text-white dark:bg-white dark:text-black rounded-full shadow-xl dark:shadow-[0_0_28px_rgba(255,255,255,0.2)] flex items-center justify-center z-50 overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-secondary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
        <span className="relative">
          {isOpen ? <X size={26} /> : <MessageSquare size={26} />}
        </span>
      </motion.button>
    </div>
  );
};

export default Chatbot;
