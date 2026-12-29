import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Github, X } from 'lucide-react';
import type { Project } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { resolveProjectSourceLink } from '../utils/showcase';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const { t } = useLanguage();

  useEffect(() => {
    if (!project) return;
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
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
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
            className="relative w-full max-w-3xl max-h-[92dvh] sm:max-h-[calc(100dvh-2.5rem)] bg-[#e5e9f0] dark:bg-zinc-950 border-t sm:border border-slate-400/35 dark:border-white/10 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-20 w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-black/70 border border-white/25 flex items-center justify-center text-white hover:bg-black/85 active:scale-95 transition-all"
            >
              <X size={18} />
            </button>

            <div className="flex-1 overflow-y-auto overscroll-contain">
              {/* Hero Preview */}
              <div className="relative aspect-[16/9] w-full bg-zinc-900 overflow-hidden">
                {project.video ? (
                  <video
                    src={project.video}
                    poster={project.videoPoster ?? project.image}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/70 via-[45%] to-black/15" />
                <div className="absolute bottom-4 left-5 right-5 sm:bottom-6 sm:left-8 sm:right-8 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                  <p className="text-sm text-zinc-200 mb-1.5 font-medium">
                    {project.year} · {project.role}
                  </p>
                  <h2
                    id="project-modal-title"
                    className="text-2xl sm:text-4xl font-bold text-white tracking-tight"
                  >
                    {project.title}
                  </h2>
                </div>
              </div>

              {/* Case Study Content */}
              <div className="p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      {t.projects.liveDemo} <ExternalLink size={15} />
                    </a>
                  )}
                  {(() => {
                    const sourceLink = resolveProjectSourceLink(project);
                    return (
                      <a
                        href={sourceLink.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#d5dce7] text-slate-900 hover:bg-[#c8d1df] border border-slate-400/30 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 dark:border-white/10 text-sm font-medium transition-colors whitespace-nowrap"
                      >
                        <Github size={16} />
                        {t.projects[sourceLink.labelKey]}
                      </a>
                    );
                  })()}
                </div>

                <div>
                  <h3 className="text-xs tracking-wide text-primary font-semibold mb-2">
                    {t.projects.overview}
                  </h3>
                  <p className="text-slate-700 dark:text-zinc-300 text-base leading-relaxed">
                    {project.overview}
                  </p>
                </div>

                {project.outcomes.length > 0 && (
                  <div className="py-4 border-y border-slate-400/25 dark:border-white/10">
                    <h3 className="text-xs tracking-wide text-primary font-semibold mb-3">
                      {t.projects.outcomes}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                      {project.outcomes.map((outcome, idx) => (
                        <div key={outcome} className="space-y-1">
                          <span className="block font-mono text-xs tabular-nums text-slate-500 dark:text-zinc-500">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <p className="text-sm font-medium text-slate-900 dark:text-zinc-100 leading-snug">
                            {outcome}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#d8dee8]/85 dark:bg-zinc-900/50 border border-slate-400/25 dark:border-white/5">
                    <h4 className="text-xs uppercase tracking-widest text-slate-600 dark:text-zinc-400 font-semibold mb-2">
                      {t.projects.challenge}
                    </h4>
                    <p className="text-slate-700 dark:text-zinc-300 text-base leading-relaxed">
                      {project.challenge}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#d8dee8]/85 dark:bg-zinc-900/50 border border-slate-400/25 dark:border-white/5">
                    <h4 className="text-xs uppercase tracking-widest text-slate-600 dark:text-zinc-400 font-semibold mb-2">
                      {t.projects.approach}
                    </h4>
                    <p className="text-slate-700 dark:text-zinc-300 text-base leading-relaxed">
                      {project.solution}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">
                    {t.projects.highlights}
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {project.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-base text-slate-700 dark:text-zinc-300 leading-relaxed"
                      >
                        <CheckCircle2 size={17} className="text-primary shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-slate-400/20 dark:border-white/10">
                  <div className="text-sm text-slate-600 dark:text-zinc-400">
                    {t.projects.stack}:{' '}
                    <span className="text-slate-900 dark:text-zinc-200 font-medium">
                      {project.tech.slice(0, 3).join(' · ')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProjectModal;
