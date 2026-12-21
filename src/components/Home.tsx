import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useScroll, useSpring, useTransform, type Variants } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Cpu,
  ExternalLink,
  Github,
  Layers,
  Linkedin,
  Palette,
  type LucideIcon,
} from 'lucide-react';
import ContactSection from './ContactSection';
import ProjectModal from './ProjectModal';
import {
  CurtainReveal,
  DividerDraw,
  RevealLine,
  ScrollTiltStage,
} from './ScrollReveal';
import { PROFILE, PROJECTS_DATA } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { PROJECT_IMAGES } from '../utils/projectImages';
import type { Project } from '../types';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 34, scale: 0.965 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.78, ease: [0.16, 1, 0.3, 1] },
  },
};

const fadeLeft: Variants = {
  hidden: { opacity: 0, x: -28 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.78, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.08 },
  },
};

const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const heroHeadingContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.085, delayChildren: 0.16 },
  },
};

const heroWordVariant: Variants = {
  hidden: { y: '145%', rotate: 2.5, opacity: 0 },
  visible: {
    y: '0%',
    rotate: 0,
    opacity: 1,
    transition: { duration: 0.82, ease: [0.16, 1, 0.3, 1] },
  },
};

const skillsList = [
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
  <div className="relative w-full overflow-hidden bg-slate-300/60 dark:bg-zinc-900/55 border-y border-slate-400/25 dark:border-white/5 py-3.5 sm:py-4 group transition-colors">
    <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
      {[0, 1].map((copy) => (
        <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
          {skillsList.map((skill, idx) => (
            <div
              key={`${copy}-${idx}`}
              className="flex items-center justify-center px-8 sm:px-12 md:px-16"
            >
              <span className="text-sm sm:text-lg md:text-xl font-bold text-slate-500/70 dark:text-zinc-500/60 tracking-[0.2em] whitespace-nowrap">
                {skill}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
    <div className="pointer-events-none absolute top-0 left-0 h-full w-12 sm:w-20 bg-gradient-to-r from-background to-transparent z-10" />
    <div className="pointer-events-none absolute top-0 right-0 h-full w-12 sm:w-20 bg-gradient-to-l from-background to-transparent z-10" />
  </div>
);

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  desc: string;
  index: number;
  isInView: boolean;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon: Icon, title, desc, index, isInView }) => {
  const order = index === 0 ? 0 : index === 2 ? 1 : 2;
  const baseDelay = order * 0.2;
  const initialPose =
    index === 0
      ? { opacity: 0, x: -44, y: 0, scale: 0.96 }
      : index === 2
        ? { opacity: 0, x: 44, y: 0, scale: 0.96 }
        : { opacity: 0, x: 0, y: 32, scale: 0.96 };

  return (
    <motion.div
      initial={initialPose}
      animate={isInView ? { opacity: 1, x: 0, y: 0, scale: 1 } : initialPose}
      transition={{
        duration: 0.65,
        delay: baseDelay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="h-full"
    >
      <div className="relative p-6 sm:p-8 rounded-[28px] bg-[#dce1ea]/95 dark:bg-zinc-900/80 border border-slate-400/35 dark:border-white/[0.08] hover:border-primary/45 dark:hover:border-primary/35 shadow-[0_8px_28px_-16px_rgba(15,23,42,0.14)] hover:shadow-[0_22px_50px_-20px_rgba(15,23,42,0.24)] dark:shadow-none dark:hover:shadow-[0_22px_56px_-22px_rgba(0,0,0,0.8)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1.5 group h-full overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 dark:via-white/20 to-transparent" />
        <div className="flex items-start justify-between mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#cfd5df] dark:bg-white/[0.06] flex items-center justify-center text-slate-700 dark:text-zinc-300 group-hover:text-primary group-hover:bg-primary/12 group-hover:border-primary/30 transition-colors duration-300 border border-slate-400/30 dark:border-white/[0.08]">
            <Icon size={22} />
          </div>
          <span className="text-[11px] font-mono tracking-wider text-slate-500/80 dark:text-zinc-500 tabular-nums">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>
        <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white mb-2.5 sm:mb-3">
          {title}
        </h3>
        <p className="text-slate-600 dark:text-zinc-400 leading-relaxed text-sm sm:text-[15px]">
          {desc}
        </p>
      </div>
    </motion.div>
  );
};

const featureIcons = [Palette, Cpu, Layers];

const Home: React.FC = () => {
  const { t } = useLanguage();
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const smoothHero = useSpring(heroProgress, { stiffness: 120, damping: 28, mass: 0.35 });
  const heroContentY = useTransform(smoothHero, [0, 1], [0, 88]);
  const heroContentScale = useTransform(smoothHero, [0, 1], [1, 0.94]);
  const heroContentOpacity = useTransform(smoothHero, [0, 0.78], [1, 0]);
  const heroSidebarY = useTransform(smoothHero, [0, 1], [0, -36]);
  const heroSidebarOpacity = useTransform(smoothHero, [0, 0.55], [1, 0]);
  const heroIndicatorOpacity = useTransform(smoothHero, [0, 0.18], [1, 0]);

  const { scrollY } = useScroll();
  const smoothScrollY = useSpring(scrollY, { stiffness: 110, damping: 26, mass: 0.45 });
  const blobOneY = useTransform(smoothScrollY, [0, 600], [0, 150]);
  const blobTwoY = useTransform(smoothScrollY, [0, 600], [0, -150]);
  const featuredSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: featuredProgress } = useScroll({
    target: featuredSectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothFeatured = useSpring(featuredProgress, { stiffness: 110, damping: 26, mass: 0.4 });
  const featuredGlowScale = useTransform(smoothFeatured, [0, 0.5, 1], [0.7, 1.15, 0.85]);
  const featuredGlowY = useTransform(smoothFeatured, [0, 1], [50, -50]);

  const featuresRowRef = useRef<HTMLDivElement | null>(null);
  const featuresInView = useInView(featuresRowRef, {
    once: true,
    amount: 'some',
    margin: '0px 0px -15% 0px',
  });

  const nextSectionRef = useRef<HTMLDivElement | null>(null);
  const [featuredModalOpen, setFeaturedModalOpen] = useState(false);

  const featuredProject: Project = useMemo(() => {
    const base = PROJECTS_DATA.find((p) => p.slug === 'shuzebi') ?? PROJECTS_DATA[0];
    const localized = t.projects.bySlug[base.slug];
    return {
      ...base,
      ...(localized ?? {}),
      image: PROJECT_IMAGES.shuzebi,
    };
  }, [t]);

  const handleScrollDown = () => {
    const lenis = (window as Window & { __lenis?: { scrollTo: (el: HTMLElement, opts?: { offset?: number; duration?: number }) => void } }).__lenis;
    if (lenis && nextSectionRef.current) {
      lenis.scrollTo(nextSectionRef.current, { offset: -72, duration: 1.15 });
    } else {
      nextSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex flex-col w-full relative overflow-x-clip">
      {/* Hero Section */}
      <section
        ref={heroSectionRef}
        className="relative min-h-[100svh] flex flex-col items-center justify-center px-4 sm:px-6 pt-24 pb-16 sm:pt-28 sm:pb-20 overflow-hidden"
      >
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute inset-0 bg-background transition-colors" />
          <motion.div
            initial={{ opacity: 0, scale: 0.78 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
            style={{ y: blobOneY }}
            className="absolute -top-12 left-[6%] sm:left-[16%] will-change-transform"
          >
            <div
              className="w-[340px] h-[340px] sm:w-[560px] sm:h-[560px] rounded-full opacity-70 dark:opacity-80 animate-blob"
              style={{
                background:
                  'radial-gradient(circle, rgba(99, 102, 241, 0.24) 0%, rgba(99, 102, 241, 0.08) 44%, transparent 72%)',
              }}
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.78 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.25, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            style={{ y: blobTwoY }}
            className="absolute -bottom-12 right-[6%] sm:right-[16%] will-change-transform"
          >
            <div
              className="w-[340px] h-[340px] sm:w-[560px] sm:h-[560px] rounded-full opacity-70 dark:opacity-75 animate-blob animation-delay-2000"
              style={{
                background:
                  'radial-gradient(circle, rgba(168, 85, 247, 0.18) 0%, rgba(168, 85, 247, 0.05) 45%, transparent 72%)',
              }}
            />
          </motion.div>
        </div>

        {/* Left Social Sidebar */}
        <motion.div
          style={{ y: heroSidebarY, opacity: heroSidebarOpacity }}
          className="hidden lg:flex flex-col absolute left-6 xl:left-8 bottom-0 top-0 justify-center gap-8 z-20 will-change-transform"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.72, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-8"
          >
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 0.76, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="h-20 w-[1px] bg-gradient-to-b from-transparent to-slate-300 dark:to-zinc-700 mx-auto origin-bottom"
            />
            <div className="flex flex-col gap-5 text-slate-500 dark:text-zinc-400">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="hover:text-slate-900 dark:hover:text-white hover:scale-110 transition-all duration-200"
              >
                <Github size={20} />
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="hover:text-slate-900 dark:hover:text-white hover:scale-110 transition-all duration-200"
              >
                <Linkedin size={20} />
              </a>
            </div>
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 0.76, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="h-20 w-[1px] bg-gradient-to-b from-slate-300 dark:from-zinc-700 to-transparent mx-auto origin-top"
            />
          </motion.div>
        </motion.div>

        {/* Right Label Sidebar */}
        <motion.div
          style={{ y: heroSidebarY, opacity: heroSidebarOpacity }}
          className="hidden lg:flex flex-col absolute right-6 xl:right-8 bottom-0 top-0 justify-center items-center gap-8 z-20 will-change-transform"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.72, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-8"
          >
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 0.76, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="h-20 w-[1px] bg-gradient-to-b from-transparent to-slate-300 dark:to-zinc-700 origin-bottom"
            />
            <div className="writing-vertical-rl text-xs tracking-[0.2em] text-slate-500 dark:text-zinc-500 font-mono uppercase select-none">
              UI⏐UX
            </div>
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 0.76, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="h-20 w-[1px] bg-gradient-to-b from-slate-300 dark:from-zinc-700 to-transparent origin-top"
            />
          </motion.div>
        </motion.div>

        <motion.div
          style={{ y: heroContentY, scale: heroContentScale, opacity: heroContentOpacity }}
          className="text-center max-w-5xl w-full mx-auto z-10 will-change-transform"
        >
          {/* Center-outward pill settle (pure compositor transform + opacity) */}
          <div className="mb-5 sm:mb-7 flex flex-col items-center gap-4">
            <motion.div
              initial={{ opacity: 0, scaleX: 0.72, scaleY: 0.92, y: -8 }}
              animate={{ opacity: 1, scaleX: 1, scaleY: 1, y: 0 }}
              transition={{ delay: 0.04, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="px-4 sm:px-5 py-1.5 sm:py-2 rounded-full border border-slate-400/35 dark:border-white/10 bg-[#e5e9f0]/90 dark:bg-white/[0.06] text-[11px] sm:text-xs font-semibold tracking-widest text-slate-700 dark:text-zinc-300 uppercase shadow-sm dark:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
            >
              {PROFILE.shortName} • {PROFILE.age} {t.hero.yearsOld}
            </motion.div>
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 0.18, duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="w-20 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent origin-center"
            />
          </div>

          {/* Lens-settle headline container with word-by-word masked reveal */}
          <motion.div
            initial={{ scale: 1.04 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.12, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="will-change-transform"
          >
            <motion.h1
              key={`${t.hero.lineOne}-${t.hero.lineTwo}`}
              variants={heroHeadingContainer}
              initial="hidden"
              animate="visible"
              className="text-[clamp(2.4rem,9.5vw,7rem)] font-bold tracking-tighter text-slate-900 dark:text-white mb-6 sm:mb-8 leading-[1.2]"
            >
              <span className="flex flex-wrap justify-center gap-x-[0.22em]">
                {t.hero.lineOne.split(' ').map((word, idx) => (
                  <span
                    key={`l1-${idx}-${word}`}
                    className="inline-block overflow-hidden pt-[0.15em] -mt-[0.15em] pb-[0.38em] -mb-[0.38em] px-[0.06em] -mx-[0.06em]"
                  >
                    <motion.span
                      variants={heroWordVariant}
                      className="inline-block origin-bottom-left pt-[0.1em] -mt-[0.1em] pb-[0.3em] -mb-[0.3em] will-change-transform"
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </span>
              <span className="flex flex-wrap justify-center gap-x-[0.22em]">
                {t.hero.lineTwo.split(' ').map((word, idx) => (
                  <span
                    key={`l2-${idx}-${word}`}
                    className="inline-block overflow-hidden pt-[0.15em] -mt-[0.15em] pb-[0.45em] -mb-[0.45em] px-[0.06em] -mx-[0.06em]"
                  >
                    <motion.span
                      variants={heroWordVariant}
                      className="inline-block origin-bottom-left pt-[0.15em] -mt-[0.15em] pb-[0.38em] -mb-[0.38em] text-transparent bg-clip-text bg-gradient-to-b from-slate-800 to-slate-400 dark:from-zinc-200 dark:to-zinc-600 will-change-transform"
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </span>
            </motion.h1>
          </motion.div>

          {/* Masked subtitle reveal */}
          <div className="overflow-hidden mb-8 sm:mb-10 max-w-2xl mx-auto pt-[0.15em] pb-[0.38em]">
            <motion.p
              initial={{ y: '130%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ delay: 0.56, duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg md:text-2xl text-slate-600 dark:text-zinc-400 leading-relaxed font-light px-1"
            >
              {t.hero.subtitle}
            </motion.p>
          </div>

          {/* Staggered CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center w-full sm:w-auto">
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.68, duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
              className="w-full sm:w-auto"
            >
              <Link
                to="/projects"
                className="group relative w-full sm:w-auto px-8 py-3.5 sm:py-4 bg-slate-900 dark:bg-white text-white dark:text-black font-semibold rounded-full overflow-hidden transition-transform active:scale-95 shadow-lg shadow-slate-900/10 dark:shadow-white/10 flex items-center justify-center"
              >
                <div className="absolute inset-0 bg-slate-800 dark:bg-zinc-200 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                <span className="relative flex items-center gap-2 whitespace-nowrap">
                  {t.hero.primaryCta}{' '}
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.78, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="w-full sm:w-auto"
            >
              <Link
                to="/about"
                className="w-full sm:w-auto px-8 py-3.5 sm:py-4 text-slate-700 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white font-medium transition-colors flex items-center justify-center gap-2 group whitespace-nowrap rounded-full"
              >
                {t.hero.secondaryCta}{' '}
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.button
          type="button"
          onClick={handleScrollDown}
          style={{ opacity: heroIndicatorOpacity }}
          aria-label={t.hero.scrollAria}
          className="hidden sm:flex absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 w-10 h-10 items-center justify-center rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-200/70 dark:text-zinc-500 dark:hover:text-white dark:hover:bg-white/5 transition-colors cursor-pointer z-10"
        >
          <motion.span
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex"
          >
            <span className="flex animate-bounce-soft">
              <ChevronDown size={22} />
            </span>
          </motion.span>
        </motion.button>
      </section>

      {/* Skills Marquee */}
      <motion.div
        ref={nextSectionRef}
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="scroll-mt-20"
      >
        <TechMarquee />
      </motion.div>

      {/* Beyond Code Section */}
      <section className="py-20 sm:py-24 md:py-28 px-4 sm:px-6 relative overflow-x-clip">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some', margin: '0px 0px -12% 0px' }}
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeLeft}
              className="mb-10 sm:mb-14 md:flex justify-between items-end gap-6"
            >
              <div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4">
                  <RevealLine>
                    {t.home.beyondTitleA}{' '}
                    <span className="text-slate-400 dark:text-zinc-500">{t.home.beyondTitleB}</span>
                  </RevealLine>
                </h2>
                <p className="text-slate-600 dark:text-zinc-400 max-w-md text-sm sm:text-base leading-relaxed">
                  {t.home.beyondSubtitle}
                </p>
              </div>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-primary hover:text-slate-900 dark:hover:text-white transition-colors mt-5 md:mt-0 whitespace-nowrap shrink-0 text-sm sm:text-base font-medium"
              >
                {t.home.viewStack} <ArrowRight size={16} />
              </Link>
            </motion.div>

            <DividerDraw className="mb-10 sm:mb-12" delay={0.08} origin="left" />

            <div ref={featuresRowRef} className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {t.home.features.map((feature, idx) => (
                <FeatureCard
                  key={feature.title}
                  icon={featureIcons[idx]}
                  title={feature.title}
                  desc={feature.desc}
                  index={idx}
                  isInView={featuresInView}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Project Spotlight: Shuzebi */}
      <section
        ref={featuredSectionRef}
        className="py-20 sm:py-24 md:py-28 px-4 sm:px-6 bg-[#cfd6e2]/55 dark:bg-white/5 border-y border-slate-400/25 dark:border-white/5 relative overflow-hidden transition-colors"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some' }}
            variants={fadeLeft}
            className="flex-1 w-full space-y-5 sm:space-y-6 z-10 text-center lg:text-left"
          >
            <motion.div
              variants={fadeUp}
              className="flex items-center justify-center lg:justify-start gap-2.5 text-xs sm:text-sm font-mono uppercase tracking-wider text-primary"
            >
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="hidden sm:inline-block w-8 h-px bg-primary origin-left"
              />
              <span>{t.home.featuredLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500 dark:text-zinc-400">{featuredProject.year}</span>
            </motion.div>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold text-slate-900 dark:text-white tracking-tight">
              <RevealLine delay={0.06}>{featuredProject.title}</RevealLine>
            </h2>
            <motion.p
              variants={fadeUp}
              className="text-slate-600 dark:text-zinc-400 text-base sm:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0"
            >
              {featuredProject.description}
            </motion.p>
            <motion.div
              variants={fadeUp}
              className="text-xs sm:text-sm font-mono text-slate-500 dark:text-zinc-400"
            >
              {featuredProject.tech.join(' · ')}
            </motion.div>
            <motion.div
              variants={fadeUp}
              className="flex flex-wrap justify-center lg:justify-start gap-3 pt-1"
            >
              <button
                type="button"
                onClick={() => setFeaturedModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-900 dark:bg-white text-white dark:text-black text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                {t.home.featuredCaseStudy}
                <ArrowUpRight size={16} />
              </button>
              <a
                href={featuredProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#e5e9f0] dark:bg-white/10 hover:bg-[#d5dce7] dark:hover:bg-white/15 border border-slate-400/35 dark:border-white/10 text-slate-900 dark:text-white text-sm font-medium transition-colors whitespace-nowrap"
              >
                {t.home.featuredLiveDemo}
                <ExternalLink size={15} />
              </a>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white transition-colors whitespace-nowrap"
              >
                {t.home.featuredAllProjects} <ArrowRight size={15} />
              </Link>
            </motion.div>
          </motion.div>

          <ScrollTiltStage
            className="w-full max-w-md lg:max-w-lg relative aspect-[3/2] shrink-0"
          >
            <motion.div
              aria-hidden="true"
              style={{
                scale: featuredGlowScale,
                y: featuredGlowY,
                background:
                  'radial-gradient(ellipse at center, rgba(99, 102, 241, 0.22) 0%, rgba(168, 85, 247, 0.12) 45%, transparent 72%)',
              }}
              className="absolute -inset-8 rounded-[48px] -z-10 pointer-events-none will-change-transform"
            />
            <CurtainReveal direction="up" delay={0.08} className="w-full h-full">
              <button
                type="button"
                onClick={() => setFeaturedModalOpen(true)}
                aria-label={`Open ${featuredProject.title} case study`}
                className="block w-full h-full bg-[#e5e9f0] dark:bg-zinc-900 border border-slate-400/35 dark:border-white/10 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl dark:shadow-2xl lg:rotate-1 hover:rotate-0 transition-transform duration-500 ease-out"
              >
                <img
                  src={PROJECT_IMAGES.shuzebi}
                  alt="Shuzebi e-commerce project preview"
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500 ease-out"
                />
              </button>
            </CurtainReveal>
          </ScrollTiltStage>
        </div>
      </section>

      {/* Contact Section */}
      <ContactSection id="contact" />

      <ProjectModal
        project={featuredModalOpen ? featuredProject : null}
        onClose={() => setFeaturedModalOpen(false)}
      />
    </div>
  );
};

export default Home;
