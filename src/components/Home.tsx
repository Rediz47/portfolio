import React, { useMemo, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform, type Variants } from 'framer-motion';
import { ArrowRight, ChevronDown, Github, Linkedin } from 'lucide-react';
import AboutSection from './AboutSection';
import ColorBends from './ColorBends';
import ContactSection from './ContactSection';
import FeaturedShowcase from './FeaturedShowcase';
import KineticAiWord from './KineticAiWord';
import ProjectModal from './ProjectModal';
import { PROFILE, PROJECTS_DATA } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import {
  PROJECT_ALPHA_VIDEOS,
  PROJECT_IMAGES,
  PROJECT_VIDEO_POSTERS,
  PROJECT_VIDEOS,
} from '../utils/projectImages';
import { orderFeaturedProjects } from '../utils/showcase';
import type { Project } from '../types';

const HERO_COLORS = ['#ff5c7a', '#8a5cff', '#00ffd1'];

const EASE_HERO: [number, number, number, number] = [0.28, 0.78, 0.36, 1];

const isOnlineStoresWord = (word: string): boolean => {
  const clean = word.toLowerCase();
  return (
    clean.startsWith('online') ||
    clean.startsWith('store') ||
    clean.startsWith('ონლაინ') ||
    clean.startsWith('მაღაზი')
  );
};

const is3dWord = (word: string): boolean => word.toLowerCase() === '3d';

const isAiWord = (word: string): boolean => word.toUpperCase() === 'AI';

const isAppsWord = (word: string): boolean => {
  const clean = word.toLowerCase();
  return clean.startsWith('app') || clean.startsWith('აპ');
};

const STORES_GRADIENT =
  'text-transparent bg-clip-text bg-[length:200%_100%] bg-gradient-to-r from-indigo-800 via-indigo-600 to-violet-600 dark:from-[#eef2ff] dark:via-[#a5b4fc] dark:to-[#818cf8]';

const THREE_D_GRADIENT =
  'text-transparent bg-clip-text bg-[length:200%_100%] bg-gradient-to-r from-sky-700 via-blue-600 to-indigo-600 dark:from-[#e0f2fe] dark:via-[#7dd3fc] dark:to-[#a5b4fc]';

const getHeroWordClass = (word: string): string => {
  if (isOnlineStoresWord(word)) return STORES_GRADIENT;
  if (is3dWord(word)) return THREE_D_GRADIENT;
  return 'text-slate-900 dark:text-white';
};

const heroHeadingContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.26 },
  },
};

const heroWordVariant: Variants = {
  hidden: {
    y: '100%',
    opacity: 0,
  },
  visible: {
    y: '0%',
    opacity: 1,
    transition: { duration: 0.65, ease: EASE_HERO },
  },
};

const skillsMarqueeList = [
  'REACT',
  'TYPESCRIPT',
  'HTML',
  'TAILWIND',
  'NODE.JS',
  'CSS',
  'THREE.JS',
  'WEBGL',
  'AI INTEGRATION',
];

const TechMarquee: React.FC = () => (
  <div className="relative w-full overflow-hidden bg-transparent py-3 sm:py-4 group transition-colors">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-500/15 dark:via-white/[0.06] to-transparent"
    />
    <div
      className="w-full overflow-hidden"
      style={{
        maskImage:
          'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
      }}
    >
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
            {skillsMarqueeList.map((skill, idx) => (
              <div
                key={`${copy}-${idx}`}
                className="flex items-center justify-center px-8 sm:px-12 md:px-16"
              >
                <span className="text-sm sm:text-lg md:text-xl font-bold text-slate-600/75 dark:text-zinc-400/70 tracking-[0.2em] whitespace-nowrap">
                  {skill}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-slate-500/15 dark:via-white/[0.06] to-transparent"
    />
  </div>
);

const scrollToId = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = (
    window as Window & {
      __lenis?: {
        scrollTo: (target: HTMLElement, opts?: { offset?: number; duration?: number }) => void;
      };
    }
  ).__lenis;
  if (lenis) {
    lenis.scrollTo(el, { offset: -72, duration: 1.0 });
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const Home: React.FC = () => {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const smoothHero = useSpring(heroProgress, { stiffness: 120, damping: 28, mass: 0.35 });
  const heroContentY = useTransform(smoothHero, [0, 1], [0, 84]);
  const heroContentScale = useTransform(smoothHero, [0, 1], [1, 0.94]);
  const heroContentOpacity = useTransform(smoothHero, [0, 0.78], [1, 0]);
  const heroSidebarY = useTransform(smoothHero, [0, 1], [0, -34]);
  const heroSidebarOpacity = useTransform(smoothHero, [0, 0.55], [1, 0]);
  const heroIndicatorOpacity = useTransform(smoothHero, [0, 0.18], [1, 0]);

  const featuredProjects: Project[] = useMemo(() => {
    const localized = PROJECTS_DATA.map((base) => {
      const copy = t.projects.bySlug[base.slug];
      return {
        ...base,
        ...(copy ?? {}),
        image: PROJECT_IMAGES[base.imageKey],
        video: PROJECT_VIDEOS[base.imageKey],
        videoAlpha: PROJECT_ALPHA_VIDEOS[base.imageKey],
        videoPoster: PROJECT_VIDEO_POSTERS[base.imageKey],
      };
    });
    return orderFeaturedProjects(localized);
  }, [t]);

  const headlineWords = t.hero.headline.split(' ');
  const splitIdx = Math.ceil(headlineWords.length / 2);
  const lineOneWords = headlineWords.slice(0, splitIdx);
  const lineTwoWords = headlineWords.slice(splitIdx);

  const renderHeroWord = (word: string, lineKey: string, globalIdx: number, isLineOne: boolean) => {
    const onlineStores = isOnlineStoresWord(word);
    const threeD = is3dWord(word);
    const ai = isAiWord(word);

    if (threeD) {
      return (
        <span
          key={`${lineKey}-${globalIdx}-${word}`}
          style={{ perspective: '900px' }}
          className="inline-block"
        >
          <motion.span
            initial={{
              opacity: 0,
              rotateX: 22,
              rotateY: -14,
              y: 22,
              scale: 0.94,
            }}
            animate={{
              opacity: 1,
              rotateX: 0,
              rotateY: 0,
              y: 0,
              scale: 1,
            }}
            whileHover={{
              rotateY: -12,
              rotateX: 7,
              scale: 1.05,
              transition: { type: 'spring', stiffness: 280, damping: 20, delay: 0 },
            }}
            transition={{
              duration: 0.72,
              delay: 0.56,
              ease: EASE_HERO,
            }}
            style={{ transformStyle: 'preserve-3d' }}
            className="inline-block origin-center will-change-transform cursor-default"
          >
            <motion.span
              animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
              transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
              className={`inline-block pb-[0.06em] -mb-[0.06em] ${getHeroWordClass(word)}`}
            >
              {word}
            </motion.span>
          </motion.span>
        </span>
      );
    }

    if (onlineStores) {
      const match = word.match(/^(.*?)([,.;:!?]+)?$/);
      const baseWord = match?.[1] ?? word;
      const trailingPunct = match?.[2] ?? '';
      return (
        <motion.span
          key={`${lineKey}-${globalIdx}-${word}`}
          whileHover={{
            y: -3,
            transition: { type: 'spring', stiffness: 300, damping: 20, delay: 0 },
          }}
          className="inline-flex items-baseline cursor-default"
        >
          <span className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
            <motion.span
              initial={{ y: '100%', opacity: 0, letterSpacing: '0.02em' }}
              animate={{ y: '0%', opacity: 1, letterSpacing: '-0.025em' }}
              transition={{
                duration: 0.65,
                delay: 0.26 + globalIdx * 0.08,
                ease: EASE_HERO,
              }}
              className="inline-block will-change-transform"
            >
              <motion.span
                animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
                className={`inline-block pb-[0.06em] -mb-[0.06em] ${getHeroWordClass(word)}`}
              >
                {baseWord}
              </motion.span>
            </motion.span>
          </span>
          {trailingPunct && (
            <span className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
              <motion.span
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.32 + globalIdx * 0.08, ease: EASE_HERO }}
                className="inline-block text-slate-900 dark:text-white"
              >
                {trailingPunct}
              </motion.span>
            </span>
          )}
        </motion.span>
      );
    }

    if (ai) {
      return (
        <span
          key={`${lineKey}-${globalIdx}-${word}`}
          className="inline-block align-bottom"
        >
          <KineticAiWord word={word} />
        </span>
      );
    }

    if (isAppsWord(word)) {
      const chars = Array.from(word);
      return (
        <span
          key={`${lineKey}-${globalIdx}-${word}`}
          aria-label={word}
          className="inline-flex overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
        >
          {chars.map((ch, cIdx) => (
            <motion.span
              key={`${ch}-${cIdx}`}
              aria-hidden="true"
              initial={{ y: '100%', opacity: 0, filter: 'blur(3px)' }}
              animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
              transition={{
                duration: 0.52,
                delay: 0.86 + cIdx * 0.045,
                ease: EASE_HERO,
              }}
              className={`inline-block pb-[0.06em] -mb-[0.06em] will-change-transform ${getHeroWordClass(word)}`}
            >
              {ch}
            </motion.span>
          ))}
        </span>
      );
    }

    if (isLineOne) {
      return (
        <span
          key={`${lineKey}-${globalIdx}-${word}`}
          className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
        >
          <motion.span
            variants={heroWordVariant}
            className="inline-block will-change-transform"
          >
            <span className={getHeroWordClass(word)}>{word}</span>
          </motion.span>
        </span>
      );
    }

    return (
      <span
        key={`${lineKey}-${globalIdx}-${word}`}
        className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
      >
        <motion.span
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          transition={{
            duration: 0.62,
            delay: 0.64 + (globalIdx - splitIdx) * 0.08,
            ease: EASE_HERO,
          }}
          className="inline-block will-change-transform"
        >
          <span className={`inline-block pb-[0.06em] -mb-[0.06em] ${getHeroWordClass(word)}`}>
            {word}
          </span>
        </motion.span>
      </span>
    );
  };

  return (
    <div id="top" className="flex flex-col w-full relative overflow-x-clip">
      {/* 1. Full Animated Hero */}
      <section
        ref={heroSectionRef}
        className="relative z-0 min-h-[100svh] flex flex-col items-center justify-center px-4 sm:px-6 pt-20 pb-10 sm:pt-28 sm:pb-20 overflow-hidden"
      >
        {/* ColorBends Hero Background (feathered smoothly into page canvas to prevent marquee seam) */}
        <motion.div
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, delay: 0, ease: EASE_HERO }}
          style={{
            maskImage: 'linear-gradient(to bottom, black 0%, black 66%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 66%, transparent 100%)',
          }}
          className="absolute inset-0 z-0 pointer-events-none overflow-hidden will-change-transform"
          aria-hidden="true"
        >
          <ColorBends
            colors={HERO_COLORS}
            rotation={90}
            speed={0.12}
            scale={1}
            frequency={1}
            warpStrength={1}
            noise={0.03}
            iterations={1}
            intensity={theme === 'dark' ? 1.08 : 0.85}
            bandWidth={6}
            transparent
            className="opacity-42 dark:opacity-68 transition-opacity duration-500"
          />
          {/* Subtle atmospheric bloom synced with headline settle (pure gradient, zero blur filter pass) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.78 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, delay: 0.15, ease: EASE_HERO }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[340px] rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.16),rgba(99,102,241,0.08)_55%,transparent_100%)] dark:bg-[radial-gradient(closest-side,rgba(139,92,246,0.2),rgba(45,212,191,0.08)_55%,transparent_100%)]"
          />
          {/* Darkened readability vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_56%_at_50%_50%,rgba(207,213,223,0.72)_0%,rgba(207,213,223,0.42)_58%,rgba(207,213,223,0.84)_100%)] dark:bg-[radial-gradient(ellipse_62%_56%_at_50%_50%,rgba(8,9,13,0.74)_0%,rgba(8,9,13,0.48)_58%,rgba(8,9,13,0.88)_100%)]" />
        </motion.div>

        {/* Left Social Sidebar (Frosted Contrast Pill Backdrop) */}
        <motion.div
          style={{ y: heroSidebarY, opacity: heroSidebarOpacity }}
          className="hidden lg:flex flex-col absolute left-6 xl:left-8 bottom-0 top-0 justify-center gap-8 z-20 will-change-transform"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.05, duration: 0.65, ease: EASE_HERO }}
            className="flex flex-col items-center gap-5"
          >
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 1.12, duration: 0.58, ease: EASE_HERO }}
              className="h-16 w-[1px] bg-gradient-to-b from-transparent to-slate-400/75 dark:to-white/25 mx-auto origin-bottom"
            />
            <div className="flex flex-col gap-3 p-2.5 rounded-full bg-white/75 dark:bg-zinc-950/75 backdrop-blur-md border border-slate-400/35 dark:border-white/15 shadow-sm text-slate-800 dark:text-zinc-100">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="p-1 hover:text-slate-950 dark:hover:text-white hover:scale-110 transition-all duration-200"
              >
                <Github size={19} />
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="p-1 hover:text-slate-950 dark:hover:text-white hover:scale-110 transition-all duration-200"
              >
                <Linkedin size={19} />
              </a>
            </div>
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 1.12, duration: 0.58, ease: EASE_HERO }}
              className="h-16 w-[1px] bg-gradient-to-b from-slate-400/75 dark:from-white/25 to-transparent mx-auto origin-top"
            />
          </motion.div>
        </motion.div>

        {/* Right Label Sidebar (Frosted Contrast Pill Backdrop matching Left Sidebar) */}
        <motion.div
          style={{ y: heroSidebarY, opacity: heroSidebarOpacity }}
          className="hidden lg:flex flex-col absolute right-6 xl:right-8 bottom-0 top-0 justify-center items-center gap-8 z-20 will-change-transform"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.05, duration: 0.65, ease: EASE_HERO }}
            className="flex flex-col items-center gap-5"
          >
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 1.12, duration: 0.58, ease: EASE_HERO }}
              className="h-16 w-[1px] bg-gradient-to-b from-transparent to-slate-400/75 dark:to-white/25 origin-bottom"
            />
            <div className="px-2.5 py-4 rounded-full bg-white/75 dark:bg-zinc-950/75 backdrop-blur-md border border-slate-400/35 dark:border-white/15 shadow-sm">
              <div className="writing-vertical-rl text-xs tracking-[0.22em] text-slate-800 dark:text-zinc-100 font-semibold uppercase select-none">
                UI⏐UX
              </div>
            </div>
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 1.12, duration: 0.58, ease: EASE_HERO }}
              className="h-16 w-[1px] bg-gradient-to-b from-slate-400/75 dark:from-white/25 to-transparent origin-top"
            />
          </motion.div>
        </motion.div>

        {/* Center Hero Copy with Full Reveal Choreography */}
        <motion.div
          style={{ y: heroContentY, scale: heroContentScale, opacity: heroContentOpacity }}
          className="text-center max-w-5xl w-full mx-auto z-10 will-change-transform"
        >
          <div className="mb-5 sm:mb-7 flex flex-col items-center gap-4">
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.12, duration: 0.55, ease: EASE_HERO }}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-1.5 sm:py-2 rounded-full border border-slate-400/45 dark:border-white/15 bg-[#e5e9f0]/95 dark:bg-zinc-950/80 backdrop-blur-md text-xs font-semibold tracking-widest text-slate-900 dark:text-zinc-100 uppercase shadow-sm dark:shadow-[0_0_20px_rgba(0,0,0,0.45)]"
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500/70 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600 dark:bg-emerald-400" />
              </span>
              {t.hero.badge}
            </motion.div>
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.55, ease: EASE_HERO }}
              className="w-20 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent origin-center"
            />
          </div>

          <motion.h1
            key={t.hero.headline}
            variants={heroHeadingContainer}
            initial="hidden"
            animate="visible"
            className="text-[clamp(2.5rem,7.5vw,5.75rem)] font-bold tracking-tighter text-slate-900 dark:text-white mb-6 sm:mb-8 leading-[1.16]"
          >
            <span className="flex flex-wrap justify-center gap-x-[0.22em]">
              {lineOneWords.map((word, idx) => renderHeroWord(word, 'l1', idx, true))}
            </span>
            <span className="flex flex-wrap justify-center gap-x-[0.22em]">
              {lineTwoWords.map((word, idx) => renderHeroWord(word, 'l2', splitIdx + idx, false))}
            </span>
          </motion.h1>

          <motion.p
            initial={{ y: 14, opacity: 0, filter: 'blur(4px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            transition={{ delay: 1.18, duration: 0.55, ease: EASE_HERO }}
            className="text-lg sm:text-xl md:text-2xl text-slate-700 dark:text-zinc-200 leading-relaxed font-light px-1 mb-8 sm:mb-10 max-w-2xl mx-auto dark:drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)]"
          >
            {t.hero.subline}
          </motion.p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center w-full sm:w-auto">
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, delay: 1.38, ease: EASE_HERO }}
              className="w-full sm:w-auto"
            >
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId('work');
                }}
                className="group relative w-full sm:w-auto px-8 py-3.5 sm:py-4 bg-slate-900 dark:bg-white text-white dark:text-black font-semibold rounded-full overflow-hidden transition-transform active:scale-95 shadow-lg shadow-slate-900/10 dark:shadow-white/10 flex items-center justify-center text-base"
              >
                <div className="absolute inset-0 bg-slate-800 dark:bg-zinc-200 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                <motion.span
                  aria-hidden="true"
                  initial={{ x: '-120%' }}
                  animate={{ x: '220%' }}
                  transition={{
                    duration: 1.9,
                    delay: 2.25,
                    repeat: Infinity,
                    repeatDelay: 5.5,
                    ease: [0.4, 0, 0.2, 1],
                  }}
                  className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-indigo-500/20"
                />
                <span className="relative flex items-center gap-2 whitespace-nowrap">
                  {t.hero.primaryCta}{' '}
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </span>
              </a>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.48, duration: 0.48, ease: EASE_HERO }}
              className="w-full sm:w-auto"
            >
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId('contact');
                }}
                className="w-full sm:w-auto px-8 py-3.5 sm:py-4 text-slate-800 hover:text-slate-950 dark:text-zinc-100 dark:hover:text-white font-medium transition-colors flex items-center justify-center gap-2 group whitespace-nowrap rounded-full text-base dark:drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]"
              >
                {t.hero.secondaryCta}{' '}
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </a>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.button
          type="button"
          onClick={() => scrollToId('work')}
          style={{ opacity: heroIndicatorOpacity }}
          aria-label="Scroll to work"
          className="hidden sm:flex absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 w-10 h-10 items-center justify-center rounded-full bg-white/65 hover:bg-white/90 dark:bg-zinc-950/65 dark:hover:bg-zinc-900/85 backdrop-blur-md border border-slate-400/35 dark:border-white/15 text-slate-700 hover:text-slate-950 dark:text-zinc-200 dark:hover:text-white shadow-sm transition-colors cursor-pointer z-10"
        >
          <motion.span
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.55, duration: 0.45, ease: EASE_HERO }}
            className="flex"
          >
            <span className="flex animate-bounce-soft">
              <ChevronDown size={22} />
            </span>
          </motion.span>
        </motion.button>
      </section>

      {/* Restored Tech Marquee */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20"
      >
        <TechMarquee />
      </motion.div>

      {/* 2. Work Showcase (with live 5s silent looping videos!) */}
      <div id="work" className="relative z-10 scroll-mt-0">
        <FeaturedShowcase
          projects={featuredProjects}
          onSelectProject={(project) => setSelectedProject(project)}
        />
      </div>

      {/* 3. Creative Editorial About Section */}
      <AboutSection
        id="about"
        projects={featuredProjects}
        onSelectProject={(project) => setSelectedProject(project)}
      />

      {/* 4. Contact Section */}
      <ContactSection id="contact" />

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
};

export default Home;
