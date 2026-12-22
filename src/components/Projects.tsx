import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import type { Project } from '../types';
import { PROFILE, PROJECTS_DATA } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { PROJECT_IMAGES } from '../utils/projectImages';
import ProjectModal from './ProjectModal';
import { DividerDraw } from './ScrollReveal';

const filterTabs = ['All', 'React', 'TypeScript', 'Three.js', 'Framer Motion'] as const;

const Projects: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<(typeof filterTabs)[number]>('All');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const { t } = useLanguage();

  const allProjects = useMemo<Project[]>(
    () =>
      PROJECTS_DATA.map((item) => {
        const copy = t.projects.bySlug[item.slug];
        return {
          ...item,
          role: copy?.role ?? item.role,
          description: copy?.description ?? item.description,
          overview: copy?.overview ?? item.overview,
          challenge: copy?.challenge ?? item.challenge,
          solution: copy?.solution ?? item.solution,
          highlights: copy?.highlights ?? item.highlights,
          image: PROJECT_IMAGES[item.imageKey],
        };
      }),
    [t]
  );

  const visibleProjects = useMemo(() => {
    if (activeFilter === 'All') return allProjects;
    return allProjects.filter((project) => project.tech.includes(activeFilter));
  }, [activeFilter, allProjects]);

  const selectedProject = useMemo(
    () => (selectedSlug ? allProjects.find((p) => p.slug === selectedSlug) ?? null : null),
    [selectedSlug, allProjects]
  );

  return (
    <div className="min-h-[100svh] pt-28 sm:pt-32 pb-16 sm:pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="text-center mb-10 sm:mb-12">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4 tracking-tight"
        >
          {t.projects.title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="text-slate-600 dark:text-zinc-400 max-w-xl mx-auto text-sm sm:text-base leading-relaxed"
        >
          {t.projects.subtitle}
        </motion.p>
      </div>

      {/* Filter Bar */}
      <div className="flex justify-center mb-10 sm:mb-12">
        <div className="inline-flex flex-wrap justify-center gap-1 p-1.5 rounded-full bg-slate-400/25 dark:bg-zinc-900/75 border border-slate-400/25 dark:border-white/[0.08]">
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilter(tab)}
                className={`relative px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-white dark:text-black'
                    : 'text-slate-700 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="project-filter-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-slate-900 dark:bg-white shadow-sm"
                  />
                )}
                <span className="relative z-10">
                  {tab === 'All' ? t.projects.allFilter : tab}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Project Showcase Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {visibleProjects.map((project, idx) => {
          const isLeft = idx % 2 === 0;

          return (
            <motion.article
              key={project.id}
              layout="position"
              initial={{ opacity: 0, y: 26, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ delay: (idx % 2) * 0.08, duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
              className="group relative rounded-[28px] bg-[#dce1ea]/95 dark:bg-zinc-900/80 border border-slate-400/35 dark:border-white/[0.08] hover:border-slate-500/45 dark:hover:border-white/[0.18] shadow-[0_8px_28px_-16px_rgba(15,23,42,0.16)] hover:shadow-[0_22px_50px_-20px_rgba(15,23,42,0.28)] dark:shadow-[0_12px_32px_-20px_rgba(0,0,0,0.6)] dark:hover:shadow-[0_26px_64px_-24px_rgba(0,0,0,0.85)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1.5 flex flex-col overflow-hidden"
            >
              {/* Subtle top hairline highlight */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 dark:via-white/20 to-transparent" />

              {/* Inset Framed Preview */}
              <div className="p-3 pb-0 sm:p-3.5 sm:pb-0">
                <button
                  type="button"
                  onClick={() => setSelectedSlug(project.slug)}
                  className="block relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-slate-300/60 dark:bg-zinc-950 ring-1 ring-inset ring-slate-900/10 dark:ring-white/10 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label={`Open ${project.title} case study`}
                >
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
                  />
                  {/* Soft hover vignette & CTA pill */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-end p-4">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 text-slate-900 text-xs font-semibold shadow-lg translate-y-2 group-hover:translate-y-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                      {t.projects.caseStudy}
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </button>
              </div>

            {/* Card Body */}
            <div className="p-5 sm:p-6 pt-5 flex flex-col flex-1 justify-between gap-5">
              <div>
                {/* Meta row */}
                <div className="flex items-center justify-between gap-3 text-[11px] sm:text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-500 mb-2.5">
                  <span className="truncate">{project.role}</span>
                  <span className="shrink-0 tabular-nums text-slate-600 dark:text-zinc-400">
                    {String(idx + 1).padStart(2, '0')} · {project.year}
                  </span>
                </div>

                {/* Title */}
                <button
                  type="button"
                  onClick={() => setSelectedSlug(project.slug)}
                  className="text-left text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-primary dark:group-hover:text-primary transition-colors leading-snug mb-2"
                >
                  {project.title}
                </button>

                {/* Description */}
                <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed line-clamp-2">
                  {project.description}
                </p>
              </div>

              {/* Footer Bar */}
              <div className="pt-4">
                <DividerDraw className="mb-4" delay={0.16 + (idx % 2) * 0.1} origin={isLeft ? 'left' : 'right'} />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[11px] sm:text-xs text-slate-600 dark:text-zinc-400 font-mono truncate max-w-[60%]">
                    {project.tech.join(' · ')}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={
                        project.githubUrl === PROFILE.githubUrl
                          ? "View Luka's GitHub profile"
                          : `View ${project.title} on GitHub`
                      }
                      aria-label={
                        project.githubUrl === PROFILE.githubUrl
                          ? "View Luka's GitHub profile"
                          : `View ${project.title} on GitHub`
                      }
                      className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-400/20 hover:bg-slate-400/35 text-slate-800 dark:bg-white/[0.06] dark:hover:bg-white/[0.14] dark:text-zinc-200 border border-slate-400/25 dark:border-white/[0.08] transition-colors"
                    >
                      <Github size={16} />
                    </a>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Open ${project.title} live demo`}
                        aria-label={`Open ${project.title} live demo`}
                        className="w-9 h-9 flex items-center justify-center rounded-full bg-primary hover:bg-primary/90 text-white shadow-sm shadow-primary/25 transition-colors"
                      >
                        <ExternalLink size={16} />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedSlug(project.slug)}
                      className="inline-flex items-center gap-1 h-9 px-3.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-black text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      {t.projects.caseStudy}
                      <ArrowUpRight
                        size={14}
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.article>
          );
        })}
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedSlug(null)} />
    </div>
  );
};

export default Projects;
