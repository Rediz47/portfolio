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
  const [copied, setCopied] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'saved' | 'error'>('idle');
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

    setStatus('submitting');
    setFeedback('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        ok?: boolean;
        delivered?: boolean;
      };

      if (!response.ok) {
        setStatus('error');
        setFeedback(data.error || t.contact.errorDefault);
        return;
      }

      setLastDraft({ name: name.trim(), email: email.trim(), message: message.trim() });
      const wasDelivered = data.delivered === true;
      setStatus(wasDelivered ? 'sent' : 'saved');
      setFeedback(wasDelivered ? t.contact.sent : t.contact.sentSaved);
      setName('');
      setEmail('');
      setMessage('');
    } catch {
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
      className={`${compact ? 'pt-8 pb-16' : 'py-14 sm:py-24 md:py-28'} px-4 sm:px-6 scroll-mt-16 sm:scroll-mt-24`}
    >
      <div className="max-w-6xl mx-auto">
        {!compact && <DividerDraw className="mb-10 sm:mb-16" />}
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
            <div className="space-y-4">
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
                className="text-slate-700 dark:text-zinc-300 text-base sm:text-lg leading-relaxed"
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
              {/* Direct Email Row (always single clean row on phones) */}
              <div className="py-3.5 border-y border-slate-400/25 dark:border-white/[0.08] flex items-center justify-between gap-2.5">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="min-h-[44px] flex items-center gap-2.5 text-slate-900 dark:text-white hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors min-w-0 flex-1"
                >
                  <Mail size={18} className="text-indigo-700 dark:text-indigo-300 shrink-0" />
                  <span className="text-[0.92rem] sm:text-base font-medium truncate">
                    {PROFILE.email}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-400/20 hover:bg-slate-400/35 text-slate-900 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] dark:text-white text-xs sm:text-sm font-medium transition-colors shrink-0 active:scale-95"
                >
                  {copied ? (
                    <Check size={14} className="text-emerald-700 dark:text-emerald-300" />
                  ) : (
                    <Copy size={14} />
                  )}
                  {copied ? t.contact.copied : t.contact.copy}
                </button>
              </div>

              {/* CV Actions */}
              <div className="flex flex-wrap gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={downloadResume}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-zinc-200 text-sm font-semibold transition-colors active:scale-[0.98] whitespace-nowrap flex-1 sm:flex-initial"
                >
                  <Download size={16} />
                  {t.contact.downloadCv}
                </button>
                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-slate-400/20 hover:bg-slate-400/35 text-slate-900 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] dark:text-white text-sm font-medium transition-colors active:scale-[0.98] whitespace-nowrap flex-1 sm:flex-initial"
                >
                  <FileText size={16} />
                  {t.contact.previewCv}
                </button>
              </div>

              {/* Social Links */}
              <div className="flex items-center gap-5 pt-0.5 text-sm font-medium">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] inline-flex items-center gap-2 text-slate-700 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white transition-colors"
                >
                  <Github size={16} />
                  GitHub
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] inline-flex items-center gap-2 text-slate-700 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white transition-colors"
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
              className="h-full p-5 sm:p-8 rounded-2xl bg-slate-400/15 dark:bg-white/[0.03] border border-slate-400/25 dark:border-white/[0.08] flex flex-col justify-between gap-5"
            >
              <div className="flex-1 flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-slate-800 dark:text-zinc-200"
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
                      className="w-full h-11 px-4 rounded-xl bg-[#e6ebf2] dark:bg-black/40 border border-slate-400/35 dark:border-white/[0.1] focus:border-slate-900 dark:focus:border-white focus:outline-none text-base text-slate-900 dark:text-white placeholder:text-slate-600 dark:placeholder:text-zinc-500 transition-colors"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-slate-800 dark:text-zinc-200"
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
                      className="w-full h-11 px-4 rounded-xl bg-[#e6ebf2] dark:bg-black/40 border border-slate-400/35 dark:border-white/[0.1] focus:border-slate-900 dark:focus:border-white focus:outline-none text-base text-slate-900 dark:text-white placeholder:text-slate-600 dark:placeholder:text-zinc-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="flex-1 flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-slate-800 dark:text-zinc-200"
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
                    className="w-full flex-1 min-h-[140px] p-4 rounded-xl bg-[#e6ebf2] dark:bg-black/40 border border-slate-400/35 dark:border-white/[0.1] focus:border-slate-900 dark:focus:border-white focus:outline-none text-base text-slate-900 dark:text-white placeholder:text-slate-600 dark:placeholder:text-zinc-500 transition-colors resize-none"
                  />
                </div>
              </div>

              {feedback && (
                <div
                  role="status"
                  className={`p-3.5 rounded-xl text-sm border ${
                    status === 'sent'
                      ? 'bg-green-500/10 border-green-500/25 text-green-700 dark:text-green-300'
                      : status === 'saved'
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
                        : 'bg-red-500/10 border-red-500/25 text-red-700 dark:text-red-300'
                  }`}
                >
                  <p>{feedback}</p>
                  {(status === 'sent' || status === 'saved') && (
                    <a
                      href={mailtoFallback}
                      className={`inline-block mt-2 text-xs font-medium underline underline-offset-2 ${
                        status === 'sent'
                          ? 'text-green-800 hover:text-slate-900 dark:text-green-200 dark:hover:text-white'
                          : 'text-amber-950 hover:text-slate-900 dark:text-amber-100 dark:hover:text-white'
                      }`}
                    >
                      {t.contact.openMailApp}
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm text-slate-700 dark:text-zinc-300">{t.contact.replyHint}</p>
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-slate-950 disabled:opacity-60 text-sm font-semibold transition-colors active:scale-[0.98] whitespace-nowrap"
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
