import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, CodeXml, Cpu, Download, FileText, Globe, History, Terminal } from 'lucide-react';
import { PROFILE, SKILLS, TIMELINE } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { downloadResume } from '../utils/resume';
import ResumeModal from './ResumeModal';

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

const BentoCard: React.FC<BentoCardProps> = ({ children, className = '', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.98, y: 20 }}
    whileInView={{ opacity: 1, scale: 1, y: 0 }}
    viewport={{ once: true, amount: 'some' }}
    transition={{ duration: 0.62, delay, ease: [0.16, 1, 0.3, 1] }}
    className={`bg-[#dce1ea]/95 dark:bg-zinc-900/80 border border-slate-400/35 dark:border-white/[0.08] shadow-[0_8px_28px_-16px_rgba(15,23,42,0.14)] hover:shadow-[0_20px_48px_-20px_rgba(15,23,42,0.22)] dark:shadow-none dark:hover:shadow-[0_20px_52px_-22px_rgba(0,0,0,0.75)] rounded-[28px] p-5 sm:p-6 hover:border-slate-500/45 dark:hover:border-white/[0.18] transition-[border-color,box-shadow] duration-300 relative overflow-hidden group flex flex-col ${className}`}
  >
    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 dark:via-white/20 to-transparent" />
    <div className="absolute inset-0 bg-gradient-to-br from-slate-900/[0.02] dark:from-white/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    <div className="relative z-10 h-full w-full flex flex-col justify-between">{children}</div>
  </motion.div>
);

const levelStyles: Record<(typeof SKILLS)[number]['level'], string> = {
  Proficient: 'bg-green-500/15 text-green-700 dark:bg-green-500/10 dark:text-green-400',
  Intermediate: 'bg-primary/15 text-primary',
  Learning: 'bg-amber-500/15 text-amber-700 dark:bg-yellow-500/10 dark:text-yellow-400',
};

const About: React.FC = () => {
  const [resumeOpen, setResumeOpen] = useState(false);
  const { t } = useLanguage();
  const exploringRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: exploringProgress } = useScroll({
    target: exploringRef,
    offset: ['start end', 'end start'],
  });
  const codeIconRotate = useTransform(exploringProgress, [0, 1], [-14, 24]);
  const codeIconY = useTransform(exploringProgress, [0, 1], [18, -18]);

  const age = PROFILE.age;
  const storyParagraphs = t.about.storyParagraphs(age);

  return (
    <div className="min-h-[100svh] pt-28 sm:pt-32 pb-16 sm:pb-20 px-4 sm:px-6 max-w-6xl mx-auto relative">
      <div className="mb-10 sm:mb-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl sm:text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-4 sm:mb-6 tracking-tight"
          >
            {t.about.greeting}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              {PROFILE.shortName}.
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-zinc-400 max-w-2xl leading-relaxed"
          >
            {t.about.bioTemplate(age)}
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.45 }}
          className="flex flex-wrap gap-3 shrink-0"
        >
          <button
            type="button"
            onClick={downloadResume}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Download size={15} />
            {t.about.downloadCv}
          </button>
          <button
            type="button"
            onClick={() => setResumeOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#e5e9f0] hover:bg-[#d5dce7] border border-slate-400/35 text-slate-900 dark:bg-white/10 dark:hover:bg-white/15 dark:border-white/10 dark:text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            <FileText size={15} />
            {t.about.previewCv}
          </button>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 auto-rows-min">
        {/* Story Card */}
        <BentoCard className="md:col-span-2 md:row-span-2 min-h-[260px] sm:min-h-[300px] bg-gradient-to-br from-[#e8ecf3] to-[#dde3ed] dark:from-zinc-900 dark:to-black">
          <div>
            <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#d5dce7] dark:bg-white/10 rounded-full flex items-center justify-center mb-5 sm:mb-6 text-slate-900 dark:text-white border border-slate-400/25 dark:border-white/10">
              <Terminal size={22} />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4">
              {t.about.storyTitle}
            </h2>
            <div className="space-y-4 text-slate-600 dark:text-zinc-400 leading-relaxed text-sm sm:text-base md:text-lg">
              {storyParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
          <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
            {t.about.traits.map((trait, idx) => (
              <React.Fragment key={trait}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{trait}</span>
              </React.Fragment>
            ))}
          </div>
        </BentoCard>

        {/* Skills Card */}
        <BentoCard
          className="md:col-span-1 md:row-span-2 min-h-[260px] sm:min-h-[300px] bg-[#e5e9f0] dark:bg-black border-slate-400/30 dark:border-white/10"
          delay={0.06}
        >
          <div>
            <div className="flex items-center gap-3 mb-5 sm:mb-6 text-slate-700 dark:text-zinc-300">
              <Cpu size={20} />
              <span className="font-semibold">{t.about.arsenalTitle}</span>
            </div>
            <ul className="space-y-3.5">
              {SKILLS.map((skill, idx) => (
                <motion.li
                  key={skill.name}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ delay: idx * 0.055, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="flex justify-between items-center border-b border-slate-200/80 dark:border-white/5 pb-2.5 last:border-0 last:pb-0 gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-slate-900 dark:text-zinc-200 text-sm font-medium">
                      {skill.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-500">
                      {t.about.categories[skill.category] ?? skill.category}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded whitespace-nowrap shrink-0 ${levelStyles[skill.level]}`}
                  >
                    {t.about.levels[skill.level]}
                  </span>
                </motion.li>
              ))}
            </ul>
          </div>
        </BentoCard>

        {/* Timeline Card */}
        <BentoCard
          className="md:col-span-3 bg-[#e5e9f0]/90 dark:bg-zinc-900/40 border-slate-400/30 dark:border-white/10"
          delay={0.1}
        >
          <div>
            <div className="flex items-center gap-2.5 mb-6 text-slate-700 dark:text-zinc-300">
              <History size={20} className="text-primary" />
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {t.about.journeyTitle}
              </h2>
            </div>
            <div className="relative">
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.95, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="hidden md:block absolute top-1/2 inset-x-6 h-px bg-gradient-to-r from-primary/20 via-primary/45 to-primary/20 origin-left -z-0"
              />
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                {TIMELINE.map((item, idx) => {
                  const localized = t.about.timeline[idx];
                  return (
                    <motion.div
                      key={item.year}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ delay: idx * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="relative p-5 rounded-2xl bg-[#cfd5df]/90 dark:bg-black/70 border border-slate-400/30 dark:border-white/[0.08] hover:border-primary/40 dark:hover:border-primary/30 transition-[border-color,transform] duration-300 hover:-translate-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono mb-2.5 tabular-nums">
                        <span className="text-primary font-semibold">
                          {item.year} · {localized?.ageLabel ?? item.age}
                        </span>
                        <span className="text-slate-500/75 dark:text-zinc-600 text-[11px]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white mb-2">
                        {localized?.title ?? item.title}
                      </h3>
                      <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed">
                        {localized?.description ?? item.description}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </BentoCard>

        {/* Currently Learning Card */}
        <BentoCard
          className="md:col-span-2 md:row-span-1 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/25 dark:border-primary/20 min-h-[160px] sm:min-h-[180px]"
          delay={0.12}
        >
          <div
            ref={exploringRef}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between h-full gap-4 sm:gap-6"
          >
            <div className="flex-1">
              <span className="text-primary text-xs font-bold uppercase tracking-widest block mb-2">
                {t.about.exploringLabel}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {t.about.exploringTitle}
              </h2>
              <p className="text-slate-600 dark:text-zinc-400 mt-2 text-sm leading-relaxed">
                {t.about.exploringDesc}
              </p>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 mt-4 text-sm text-slate-900 dark:text-white hover:text-primary dark:hover:text-primary transition-colors font-medium"
              >
                {t.about.exploringCta} <ArrowRight size={15} />
              </Link>
            </div>
            <motion.div
              style={{ rotate: codeIconRotate, y: codeIconY }}
              className="hidden sm:block text-slate-900/12 dark:text-white/12 select-none pointer-events-none shrink-0 will-change-transform"
            >
              <CodeXml size={84} />
            </motion.div>
          </div>
        </BentoCard>

        {/* Location Card */}
        <BentoCard
          className="md:col-span-1 md:row-span-1 bg-[#e5e9f0] dark:bg-zinc-900/60 min-h-[160px] sm:min-h-[180px]"
          delay={0.16}
        >
          <div className="flex flex-col justify-center items-center text-center h-full">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-3 text-blue-600 dark:text-blue-400">
              <Globe size={22} />
            </div>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
              {age}
            </h3>
            <p className="text-slate-500 dark:text-zinc-500 text-xs uppercase tracking-wider mt-1">
              {t.about.yearsOldLabel}
            </p>
            <div className="w-1/2 h-[1px] bg-slate-200 dark:bg-white/5 my-3" />
            <p className="text-slate-900 dark:text-white font-medium text-sm">{PROFILE.location}</p>
          </div>
        </BentoCard>
      </div>

      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
};

export default About;
