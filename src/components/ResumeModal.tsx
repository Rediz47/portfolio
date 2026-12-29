import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Mail, MapPin, X } from 'lucide-react';
import { PROFILE, PROJECTS_DATA, SKILLS } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { downloadResume } from '../utils/resume';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
        >
          <div
            className="absolute inset-0 bg-slate-900/65 dark:bg-black/82 sm:backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 24 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-2xl max-h-[92dvh] sm:max-h-[calc(100dvh-2.5rem)] bg-[#e5e9f0] dark:bg-zinc-950 border-t sm:border border-slate-400/35 dark:border-white/10 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-5 sm:px-7 py-4 border-b border-slate-400/25 dark:border-white/10 flex items-center justify-between gap-4 shrink-0 bg-[#d8dee8]/90 dark:bg-zinc-900/60">
              <div className="min-w-0">
                <h2
                  id="resume-modal-title"
                  className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate"
                >
                  {PROFILE.name} — CV
                </h2>
                <p className="text-sm text-slate-700 dark:text-zinc-300 truncate">{PROFILE.role}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={downloadResume}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Download size={15} />
                  {t.resume.downloadCv}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.resume.closeAria}
                  className="w-11 h-11 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-slate-700 hover:text-slate-950 hover:bg-slate-300/60 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-white/10 active:scale-95 transition-all"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-7 space-y-6 text-sm">
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-slate-700 dark:text-zinc-300 text-sm border-b border-slate-400/20 dark:border-white/5 pb-4">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-primary" />
                  {PROFILE.location}
                </span>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <Mail size={14} className="text-primary" />
                  {PROFILE.email}
                </a>
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-[0.14em] text-indigo-700 dark:text-indigo-300 font-semibold mb-2">
                  {t.resume.summary}
                </h3>
                <p className="text-slate-700 dark:text-zinc-300 text-base leading-relaxed">
                  {t.about.lines(PROFILE.age).join(' ')}
                </p>
              </div>

              <div className="pt-5 border-t border-slate-400/20 dark:border-white/[0.08]">
                <h3 className="text-xs uppercase tracking-[0.14em] text-indigo-700 dark:text-indigo-300 font-semibold mb-3">
                  {t.resume.skills}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {SKILLS.map((skill) => (
                    <span
                      key={skill.name}
                      className="px-3 py-1.5 rounded-full bg-slate-400/20 dark:bg-white/[0.06] text-slate-900 dark:text-zinc-100 text-sm font-medium"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-5 border-t border-slate-400/20 dark:border-white/[0.08]">
                <h3 className="text-xs uppercase tracking-[0.14em] text-indigo-700 dark:text-indigo-300 font-semibold mb-3">
                  {t.resume.projects}
                </h3>
                <div className="divide-y divide-slate-400/20 dark:divide-white/[0.07]">
                  {PROJECTS_DATA.map((project) => {
                    const copy = t.projects.bySlug[project.slug];
                    return (
                      <div key={project.id} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap justify-between items-baseline gap-2 mb-1">
                          <h4 className="text-slate-900 dark:text-white font-semibold text-base">
                            {project.title}
                          </h4>
                          <span className="text-sm font-medium text-slate-600 dark:text-zinc-300 tabular-nums">
                            {project.year} · {copy?.role ?? project.role}
                          </span>
                        </div>
                        <p className="text-slate-700 dark:text-zinc-300 text-base leading-relaxed mb-1.5">
                          {copy?.overview ?? project.overview}
                        </p>
                        <p className="text-sm font-medium text-slate-600 dark:text-zinc-400">
                          {project.tech.join(' · ')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-5 border-t border-slate-400/20 dark:border-white/[0.08]">
                <h3 className="text-xs uppercase tracking-[0.14em] text-indigo-700 dark:text-indigo-300 font-semibold mb-3">
                  {t.resume.journey}
                </h3>
                <div className="space-y-2.5">
                  {t.about.timeline.map((item) => (
                    <div key={item.year} className="flex gap-4 text-base">
                      <span className="font-semibold text-indigo-700 dark:text-indigo-300 w-14 shrink-0 tabular-nums">
                        {item.year}
                      </span>
                      <span className="text-slate-800 dark:text-zinc-200">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ResumeModal;
