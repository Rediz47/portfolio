import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  FileText,
  Github,
  Linkedin,
  LoaderCircle,
  Mail,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { downloadResume } from '../utils/resume';
import ResumeModal from './ResumeModal';
import { DividerDraw, RevealLine } from './ScrollReveal';

interface ContactSectionProps {
  id?: string;
  compact?: boolean;
}

const ContactSection: React.FC<ContactSectionProps> = ({ id = 'contact', compact = false }) => {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [copied, setCopied] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'unavailable' | 'error'>(
    'idle'
  );
  const [feedback, setFeedback] = useState('');
  const [lastDraft, setLastDraft] = useState<{ name: string; email: string; message: string } | null>(
    null
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === 'submitting') return;

    const draft = { name: name.trim(), email: email.trim(), message: message.trim() };
    setStatus('submitting');
    setFeedback('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: draft.name, email: draft.email, message: draft.message, website }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        ok?: boolean;
        code?: string;
      };

      if (!response.ok) {
        setLastDraft(draft);
        if (data.code === 'CONTACT_NOT_CONFIGURED') {
          setStatus('unavailable');
          setFeedback(t.contact.notConfigured);
          return;
        }
        setStatus('error');
        setFeedback(data.error || t.contact.errorDefault);
        return;
      }

      setLastDraft(draft);
      setStatus('sent');
      setFeedback(t.contact.sent);
      setName('');
      setEmail('');
      setMessage('');
      setWebsite('');
    } catch {
      setLastDraft(draft);
      setStatus('error');
      setFeedback(t.contact.errorNetwork);
    }
  };

  const mailtoFallback = lastDraft
    ? `mailto:${PROFILE.email}?subject=${encodeURIComponent(
        `Portfolio inquiry from ${lastDraft.name}`
      )}&body=${encodeURIComponent(`${lastDraft.message}\n\nReply to: ${lastDraft.email}`)}`
    : `mailto:${PROFILE.email}`;

  return (
    <section
      id={id}
      className={`${compact ? 'pt-8 pb-16' : 'py-20 sm:py-24 md:py-28'} px-4 sm:px-6 scroll-mt-24`}
    >
      <div className="max-w-6xl mx-auto">
        {!compact && <DividerDraw className="mb-14 sm:mb-16" />}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Direct Contact & CV */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some' }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.08 } },
            }}
            className="lg:col-span-5 flex flex-col justify-between gap-8"
          >
            <div className="space-y-5">
              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
                  },
                }}
                className="text-xs sm:text-sm font-mono uppercase tracking-wider text-primary"
              >
                {t.contact.kicker}
              </motion.p>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
                <RevealLine delay={0.04}>{t.contact.heading}</RevealLine>
              </h2>
              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.72, ease: [0.16, 1, 0.3, 1] },
                  },
                }}
                className="text-slate-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed"
              >
                {t.contact.availability}
              </motion.p>
            </div>

            <motion.div
              variants={{
                hidden: { opacity: 0, y: 24, scale: 0.98 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.74, ease: [0.16, 1, 0.3, 1] },
                },
              }}
              className="space-y-4"
            >
              {/* Direct Email Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#dce1ea]/90 dark:bg-zinc-900/50 border border-slate-400/35 dark:border-white/[0.08] shadow-[0_8px_28px_-16px_rgba(15,23,42,0.14)] dark:shadow-none flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="flex items-center gap-3 text-slate-900 dark:text-white hover:text-primary dark:hover:text-primary transition-colors min-w-0"
                >
                  <span className="w-10 h-10 rounded-full bg-[#cfd5df] dark:bg-white/5 border border-slate-400/30 dark:border-white/10 flex items-center justify-center shrink-0">
                    <Mail size={18} className="text-primary" />
                  </span>
                  <span className="text-sm sm:text-base font-medium truncate">
                    {PROFILE.email}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#cfd5df] hover:bg-[#c3cbd8] text-slate-900 dark:bg-white/10 dark:hover:bg-white/15 dark:text-white text-xs font-medium transition-colors shrink-0"
                >
                  {copied ? (
                    <Check size={14} className="text-green-600 dark:text-green-400" />
                  ) : (
                    <Copy size={14} />
                  )}
                  {copied ? t.contact.copied : t.contact.copy}
                </button>
              </div>

              {/* CV Actions */}
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={downloadResume}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 text-sm font-semibold transition-colors whitespace-nowrap flex-1 sm:flex-initial"
                >
                  <Download size={16} />
                  {t.contact.downloadCv}
                </button>
                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#dce1ea] hover:bg-[#cfd5df] border border-slate-400/35 text-slate-900 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:border-white/10 dark:text-white text-sm font-medium transition-colors whitespace-nowrap flex-1 sm:flex-initial"
                >
                  <FileText size={16} />
                  {t.contact.previewCv}
                </button>
              </div>

              {/* Social Links */}
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm text-slate-700 hover:text-slate-900 bg-[#dce1ea] hover:bg-[#cfd5df] border border-slate-400/30 dark:text-zinc-400 dark:hover:text-white dark:bg-white/5 dark:hover:bg-white/10 dark:border-white/5 transition-colors"
                >
                  <Github size={16} />
                  GitHub
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm text-slate-700 hover:text-slate-900 bg-[#dce1ea] hover:bg-[#cfd5df] border border-slate-400/30 dark:text-zinc-400 dark:hover:text-white dark:bg-white/5 dark:hover:bg-white/10 dark:border-white/5 transition-colors"
                >
                  <Linkedin size={16} />
                  LinkedIn
                </a>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ delay: 0.08, duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="relative h-full p-6 sm:p-8 rounded-[28px] bg-[#dce1ea]/95 dark:bg-zinc-900/80 border border-slate-400/35 dark:border-white/[0.08] shadow-[0_8px_28px_-16px_rgba(15,23,42,0.16)] dark:shadow-none flex flex-col justify-between gap-5 overflow-hidden"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 dark:via-white/20 to-transparent" />
              <div className="space-y-4">
                {/* Honeypot field to catch automated spam bots without affecting real visitors */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-slate-600 dark:text-zinc-400"
                    >
                      {t.contact.nameLabel}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.contact.namePlaceholder}
                      className="w-full h-11 px-4 rounded-xl bg-[#e3e8f0] dark:bg-black/50 border border-slate-400/35 dark:border-zinc-800 focus:border-primary focus:outline-none text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-zinc-600 transition-colors"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-slate-600 dark:text-zinc-400"
                    >
                      {t.contact.emailLabel}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.contact.emailPlaceholder}
                      className="w-full h-11 px-4 rounded-xl bg-[#e3e8f0] dark:bg-black/50 border border-slate-400/35 dark:border-zinc-800 focus:border-primary focus:outline-none text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-zinc-600 transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-slate-600 dark:text-zinc-400"
                  >
                    {t.contact.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    minLength={10}
                    maxLength={2000}
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.contact.messagePlaceholder}
                    className="w-full p-4 rounded-xl bg-[#e3e8f0] dark:bg-black/50 border border-slate-400/35 dark:border-zinc-800 focus:border-primary focus:outline-none text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-zinc-600 transition-colors resize-none"
                  />
                </div>
              </div>

              {feedback && (
                <div
                  role="status"
                  className={`p-3.5 rounded-xl text-sm border ${
                    status === 'sent'
                      ? 'bg-green-500/10 border-green-500/25 text-green-700 dark:text-green-300'
                      : status === 'unavailable'
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-200'
                        : 'bg-red-500/10 border-red-500/25 text-red-700 dark:text-red-300'
                  }`}
                >
                  <p>{feedback}</p>
                  {(status === 'sent' || status === 'unavailable' || status === 'error') && (
                    <a
                      href={mailtoFallback}
                      className={`inline-block mt-2 text-xs font-medium underline underline-offset-2 transition-colors ${
                        status === 'sent'
                          ? 'text-green-800 hover:text-slate-900 dark:text-green-200 dark:hover:text-white'
                          : status === 'unavailable'
                            ? 'text-amber-900 hover:text-slate-900 dark:text-amber-100 dark:hover:text-white'
                            : 'text-red-800 hover:text-slate-900 dark:text-red-200 dark:hover:text-white'
                      }`}
                    >
                      {status === 'sent' ? t.contact.openMailApp : t.contact.sendViaEmailApp}
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500 dark:text-zinc-500">{t.contact.replyHint}</p>
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary hover:bg-primary/90 disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  {status === 'submitting' ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      {t.contact.sending}
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      {t.contact.send}
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>

      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
    </section>
  );
};

export default ContactSection;
