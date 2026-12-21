import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Github, X } from 'lucide-react';
import type { Project } from '../types';
import { useLanguage } from '../context/LanguageContext';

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
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <div
            className="absolute inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-3xl max-h-[calc(100dvh-2.5rem)] bg-[#e5e9f0] dark:bg-zinc-950 border border-slate-400/35 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/65 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-black/85 transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex-1 overflow-y-auto overscroll-contain">
              {/* Hero Preview */}
              <div className="relative aspect-[16/9] w-full bg-zinc-900 overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 sm:bottom-6 sm:left-8 sm:right-8">
                  <p className="text-xs text-zinc-200 mb-1.5">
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
              <div className="p-5 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center gap-3">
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
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#d5dce7] text-slate-900 hover:bg-[#c8d1df] border border-slate-400/30 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 dark:border-white/10 text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    <Github size={16} />
                    {project.githubLabel}
                  </a>
                </div>

                <div>
                  <h3 className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">
                    {t.projects.overview}
                  </h3>
                  <p className="text-slate-700 dark:text-zinc-300 text-sm sm:text-base leading-relaxed">
                    {project.overview}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#d8dee8]/85 dark:bg-zinc-900/50 border border-slate-400/25 dark:border-white/5">
                    <h4 className="text-xs uppercase tracking-widest text-slate-600 dark:text-zinc-400 font-semibold mb-2">
                      {t.projects.challenge}
                    </h4>
                    <p className="text-slate-700 dark:text-zinc-300 text-sm leading-relaxed">
                      {project.challenge}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#d8dee8]/85 dark:bg-zinc-900/50 border border-slate-400/25 dark:border-white/5">
                    <h4 className="text-xs uppercase tracking-widest text-slate-500 dark:text-zinc-400 font-semibold mb-2">
                      {t.projects.approach}
                    </h4>
                    <p className="text-slate-700 dark:text-zinc-300 text-sm leading-relaxed">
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
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-zinc-300 leading-relaxed"
                      >
                        <CheckCircle2 size={16} className="text-primary shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-white/5">
                  <div className="text-xs text-slate-500 dark:text-zinc-500">
                    {t.projects.stack}:{' '}
                    <span className="text-slate-800 dark:text-zinc-300">
                      {project.tech.join(' · ')}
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
