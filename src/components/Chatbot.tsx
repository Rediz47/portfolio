import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LoaderCircle, MessageSquare, Send, X } from 'lucide-react';
import { generateAIResponse } from '../services/ai';
import type { ChatMessage } from '../types';
import chatbotAvatar from '../assets/chatbot.png';

const renderTextWithLinks = (text: string): React.ReactNode[] => {
  const plainLinkRegex = /(https?:\/\/[^\s]+|www\.[^\s]+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi;
  const markdownLinkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

  const linkifyPlain = (segment: string, keyPrefix: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = plainLinkRegex.exec(segment)) !== null) {
      const start = match.index;
      const value = match[0];
      if (start > lastIndex) {
        parts.push(segment.slice(lastIndex, start));
      }
      const isEmail = value.includes('@') && !value.startsWith('http') && !value.startsWith('www.');
      const href = isEmail
        ? `mailto:${value}`
        : value.startsWith('http')
          ? value
          : `https://${value}`;

      parts.push(
        <a
          key={`${keyPrefix}-${start}-${value}`}
          href={href}
          target={isEmail ? undefined : '_blank'}
          rel={isEmail ? undefined : 'noopener noreferrer'}
          className="text-primary underline underline-offset-2 hover:text-white transition-colors"
        >
          {value}
        </a>
      );
      lastIndex = start + value.length;
    }

    if (lastIndex < segment.length) {
      parts.push(segment.slice(lastIndex));
    }
    return parts;
  };

  const result: React.ReactNode[] = [];
  let cursor = 0;
  let mdMatch: RegExpExecArray | null;

  while ((mdMatch = markdownLinkRegex.exec(text)) !== null) {
    const start = mdMatch.index;
    const full = mdMatch[0];
    const label = mdMatch[1];
    const url = mdMatch[2];

    if (start > cursor) {
      result.push(...linkifyPlain(text.slice(cursor, start), `plain-${start}`));
    }
    result.push(
      <a
        key={`md-${start}-${url}`}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline underline-offset-2 hover:text-white transition-colors"
      >
        {label}
      </a>
    );
    cursor = start + full.length;
  }

  if (cursor < text.length) {
    result.push(...linkifyPlain(text.slice(cursor), 'plain-tail'));
  }
  return result;
};

const quickPrompts = [
  "What are Luka's main skills?",
  'Tell me about  3D Website Showcase',
  'Is Luka available for hire?',
];

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [avatarPreviewOpen, setAvatarPreviewOpen] = useState(false);
  const [hasConnected, setHasConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showConnectingOverlay, setShowConnectingOverlay] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "Greetings. I am Nugzari, Luka's AI assistant. I am here to provide information about his development work and projects.",
      timestamp: new Date(),
    },
  ]);
  const [isThinking, setIsThinking] = useState(false);
  const [typingMessageId, setTypingMessageId] = useState<string | null>(null);
  const [typingText, setTypingText] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen, typingText]);

  const typeOutMessage = useCallback((fullText: string, messageId: string) => {
    setTypingMessageId(messageId);
    setTypingText('');
    let index = 0;

    const tick = () => {
      if (index < fullText.length) {
        const nextSlice = fullText.slice(0, index + 1);
        setTypingText(nextSlice);
        setMessages((prev) =>
          prev.map((msg) => (msg.id === messageId ? { ...msg, text: nextSlice } : msg))
        );
        index += 1;
        setTimeout(tick, 30);
      } else {
        setTypingMessageId(null);
        setTypingText('');
      }
    };
    tick();
  }, []);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isThinking) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsThinking(true);

    try {
      const replyText = await generateAIResponse(userMessage.text);
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: '',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsThinking(false);
      typeOutMessage(replyText, botMessage.id);
    } catch (error) {
      console.error(error);
      setIsThinking(false);
    }
  };

  const handleSend = async (text: string) => {
    if (!text.trim() || isThinking) return;

    if (!hasConnected) {
      if (isConnecting) return;
      setHasConnected(true);
      setIsConnecting(true);
      setShowConnectingOverlay(true);
      setInputValue('');
      window.setTimeout(() => {
        setShowConnectingOverlay(false);
        setIsConnecting(false);
        sendMessage(text);
      }, 1500);
      return;
    }

    await sendMessage(text);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    handleSend(inputValue);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Avatar Preview Modal */}
      <AnimatePresence>
        {avatarPreviewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60]"
          >
            <div
              className="absolute inset-0 bg-black/70"
              onClick={() => setAvatarPreviewOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            >
              <div className="relative">
                <button
                  onClick={() => setAvatarPreviewOpen(false)}
                  className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-black/70 border border-white/10 flex items-center justify-center text-white hover:bg-black/90 transition-colors"
                  title="Close"
                >
                  <X size={18} />
                </button>
                <img
                  src={chatbotAvatar}
                  alt="Chatbot"
                  className="w-56 h-56 sm:w-72 sm:h-72 object-cover rounded-3xl border border-white/10 shadow-2xl"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative mb-4 w-[350px] sm:w-[400px] bg-black/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[500px]"
          >
            <AnimatePresence>
              {showConnectingOverlay && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-50 flex items-center justify-center"
                >
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px]" />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: 10 }}
                    transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }}
                    className="relative"
                  >
                    <div className="px-7 py-5 rounded-2xl bg-zinc-950/90 border border-white/10 shadow-2xl min-w-[260px] text-center">
                      <div className="text-white font-semibold tracking-wide">Please wait</div>
                      <div className="mt-2 text-xs text-zinc-400">Connecting To Chatbot...</div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-zinc-900 to-black border-b border-white/10 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setAvatarPreviewOpen(true)}
                    className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-white border border-white/10 overflow-hidden"
                    title="View avatar"
                  >
                    <img
                      src={chatbotAvatar}
                      alt="Chatbot"
                      className="w-6 h-6 object-cover rounded-full"
                    />
                  </button>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-black rounded-full" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm tracking-wide">Nugzari</h3>
                  <p className="text-[10px] text-zinc-400">Luka's Assistant</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-full"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm ${
                      msg.role === 'user'
                        ? 'bg-white text-black rounded-br-sm'
                        : 'bg-zinc-900 text-zinc-100 rounded-bl-sm border border-white/10'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">
                      {renderTextWithLinks(msg.text)}
                      {typingMessageId === msg.id && (
                        <span className="inline-block w-2 h-4 bg-primary ml-1 animate-pulse" />
                      )}
                    </p>
                  </div>
                </div>
              ))}

              {!isThinking && messages.length < 4 && messages[messages.length - 1].role === 'model' && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {quickPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(prompt)}
                      className="text-xs bg-zinc-800 hover:bg-zinc-700 border border-white/5 text-zinc-300 py-2 px-3 rounded-full transition-colors text-left"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {isThinking && (
                <div className="flex justify-start">
                  <div className="bg-zinc-900 rounded-2xl rounded-bl-none px-4 py-3 border border-white/5 flex items-center gap-3">
                    <LoaderCircle className="animate-spin text-primary" size={16} />
                    <span className="text-xs text-zinc-400 font-medium tracking-wide">
                      Thinking...
                    </span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-white/10 bg-zinc-900/50">
              <form onSubmit={handleSubmit} className="flex gap-2 relative items-end">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask Nugzari..."
                  className="flex-1 bg-black/50 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary transition-colors placeholder:text-zinc-600 h-[46px]"
                />
                <button
                  type="submit"
                  disabled={isThinking || isConnecting || !inputValue.trim()}
                  className="p-3 bg-white text-black rounded-xl hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="group relative w-16 h-16 bg-white rounded-full shadow-[0_0_30px_rgba(255,255,255,0.2)] flex items-center justify-center text-black z-50 overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-secondary/20 opacity-0 group-hover:opacity-100 transition-opacity" />
        {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
      </motion.button>
    </div>
  );
};

export default Chatbot;
