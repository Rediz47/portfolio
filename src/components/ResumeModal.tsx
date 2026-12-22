import React, { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Mail, MapPin, Printer, X } from 'lucide-react';
import { PROFILE, PROJECTS_DATA, SKILLS, TIMELINE } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { downloadResume, printResumeAsPdf } from '../utils/resume';
import { useModalAccessibility } from '../hooks/useModalAccessibility';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useModalAccessibility({
    isOpen,
    onClose,
    containerRef: dialogRef,
    initialFocusRef: closeButtonRef,
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
        >
          <div
            className="absolute inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-2xl max-h-[calc(100dvh-2.5rem)] bg-[#e5e9f0] dark:bg-zinc-950 border border-slate-400/35 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-5 sm:px-7 py-4 border-b border-slate-400/25 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[#d8dee8]/90 dark:bg-zinc-900/60">
              <div className="min-w-0">
                <h2
                  id="resume-modal-title"
                  className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate"
                >
                  {PROFILE.name} — CV
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">{PROFILE.role}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={printResumeAsPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Printer size={15} />
                  {t.resume.printPdf}
                </button>
                <button
                  type="button"
                  onClick={downloadResume}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#e5e9f0] hover:bg-[#cfd5df] border border-slate-400/35 text-slate-900 dark:bg-white/10 dark:hover:bg-white/15 dark:border-white/10 dark:text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
                >
                  <Download size={14} />
                  {t.resume.downloadCv}
                </button>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label={t.resume.closeAria}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7 space-y-6 text-sm">
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-slate-600 dark:text-zinc-400 text-xs sm:text-sm border-b border-slate-200 dark:border-white/5 pb-4">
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
                <h3 className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">
                  {t.resume.summary}
                </h3>
                <p className="text-slate-700 dark:text-zinc-300 leading-relaxed">
                  {t.about.bioTemplate(PROFILE.age)}
                </p>
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">
                  {t.resume.skills}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {SKILLS.map((skill) => (
                    <div
                      key={skill.name}
                      className="px-3 py-2 rounded-xl bg-[#d8dee8]/85 dark:bg-white/5 border border-slate-400/25 dark:border-white/5"
                    >
                      <div className="text-slate-900 dark:text-white font-medium text-sm">
                        {skill.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                        {t.about.levels[skill.level]}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">
                  {t.resume.projects}
                </h3>
                <div className="space-y-4">
                  {PROJECTS_DATA.map((project) => {
                    const copy = t.projects.bySlug[project.slug];
                    return (
                      <div
                        key={project.id}
                        className="p-4 rounded-2xl bg-[#d8dee8]/85 dark:bg-zinc-900/50 border border-slate-400/25 dark:border-white/5"
                      >
                        <div className="flex flex-wrap justify-between items-baseline gap-2 mb-1">
                          <h4 className="text-slate-900 dark:text-white font-semibold">
                            {project.title}
                          </h4>
                          <span className="text-xs text-slate-500 dark:text-zinc-500">
                            {project.year} · {copy?.role ?? project.role}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed mb-2">
                          {copy?.overview ?? project.overview}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-zinc-500">
                          {project.tech.join(' · ')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">
                  {t.resume.journey}
                </h3>
                <div className="space-y-3">
                  {TIMELINE.map((item, idx) => {
                    const localized = t.about.timeline[idx];
                    return (
                      <div key={item.year} className="flex gap-4">
                        <div className="text-xs font-mono text-slate-500 dark:text-zinc-500 w-12 shrink-0 pt-0.5 tabular-nums">
                          {item.year}
                        </div>
                        <div>
                          <div className="text-slate-900 dark:text-white font-medium text-sm">
                            {localized?.title ?? item.title}{' '}
                            <span className="text-slate-500 dark:text-zinc-500 font-normal">
                              ({localized?.ageLabel ?? item.age})
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
                            {localized?.description ?? item.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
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
