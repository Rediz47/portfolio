import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import type { Project } from '../types';
import { PROFILE } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import {
  getCompactProjectLabel,
  getTimelineProjectSlugs,
} from '../utils/timeline';
import {
  AUTO_DRAW_DURATION_SEC,
  easeAutoDrawProgress,
  getActiveIndexFromHeadX,
  getDrawHeadX,
  getProgressForYearAnchor,
  getStaggeredReveal,
  getWaveYearAnchors,
} from '../utils/waveTimeline';
import { DividerDraw } from './ScrollReveal';
import WaveTimelineCanvas from './WaveTimelineCanvas';

interface AboutSectionProps {
  id?: string;
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

const EASE_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];

const formatTbilisiTime = (date: Date): string => {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Tbilisi',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return '';
  }
};

interface TimelineEntry {
  year: string;
  label: string;
  detail: string;
  projectSlug?: string;
}

interface MilestoneColumnProps {
  item: TimelineEntry;
  index: number;
  anchorNx: number;
  isActive: boolean;
  progressValue: MotionValue<number>;
  linkedProjects: Project[];
  reducedMotion: boolean;
  onSelectYear: (idx: number) => void;
  onSelectProject: (project: Project) => void;
}

const MilestoneColumn: React.FC<MilestoneColumnProps> = ({
  item,
  index,
  anchorNx,
  isActive,
  progressValue,
  linkedProjects,
  reducedMotion,
  onSelectYear,
  onSelectProject,
}) => {
  // Every piece stays strictly hidden until the ribbons actually CROSS this year,
  // then cascades cleanly: hairline -> year/heading -> detail -> project links!
  const isCompactMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const lineReveal = useTransform(progressValue, (p) =>
    reducedMotion || isCompactMobile ? 1 : getStaggeredReveal(getDrawHeadX(p), anchorNx, -0.005, 0.085)
  );
  const titleReveal = useTransform(progressValue, (p) =>
    reducedMotion || isCompactMobile ? 1 : getStaggeredReveal(getDrawHeadX(p), anchorNx, 0.015, 0.085)
  );
  const detailReveal = useTransform(progressValue, (p) =>
    reducedMotion || isCompactMobile ? 1 : getStaggeredReveal(getDrawHeadX(p), anchorNx, 0.045, 0.09)
  );
  const linksReveal = useTransform(progressValue, (p) =>
    reducedMotion || isCompactMobile ? 1 : getStaggeredReveal(getDrawHeadX(p), anchorNx, 0.075, 0.09)
  );

  const lineScaleX = useTransform(lineReveal, (r) => r);
  const lineOpacity = useTransform(lineReveal, (r) => Math.min(1, r * 1.4));

  const titleOpacity = useTransform(titleReveal, (r) => r);
  const titleY = useTransform(titleReveal, (r) => (1 - r) * 22);
  const titleScale = useTransform(titleReveal, (r) => 0.94 + r * 0.06);

  const detailOpacity = useTransform(detailReveal, (r) => r);
  const detailY = useTransform(detailReveal, (r) => (1 - r) * 16);

  const linksOpacity = useTransform(linksReveal, (r) => r);
  const linksY = useTransform(linksReveal, (r) => (1 - r) * 12);

  const stairOffsetClass =
    index === 0
      ? 'md:mt-[78px] lg:mt-[88px] xl:mt-[96px]'
      : index === 1
        ? 'md:mt-[39px] lg:mt-[44px] xl:mt-[48px]'
        : 'md:mt-0';

  return (
    <li
      onClick={() => onSelectYear(index)}
      className={`group relative flex flex-col cursor-pointer pointer-events-auto focus-within:outline-none ${stairOffsetClass}`}
    >
      {/* Subtle architectural translucent glass stair riser descending from each wave crossing */}
      <motion.div
        style={reducedMotion ? undefined : { opacity: lineOpacity }}
        className={`relative flex-1 flex flex-col items-start md:items-center md:mx-1.5 px-4 sm:px-6 md:px-5 pt-3.5 pb-4 md:pt-0 md:pb-7 rounded-2xl md:rounded-b-none md:rounded-t-2xl border-t transition-all duration-500 ${
          isActive
            ? 'border-indigo-500/[0.22] dark:border-violet-300/[0.18] bg-gradient-to-b from-indigo-500/[0.095] via-violet-500/[0.036] to-transparent dark:from-violet-400/[0.10] dark:via-indigo-400/[0.038] dark:to-transparent'
            : 'border-slate-900/[0.07] dark:border-white/[0.055] bg-gradient-to-b from-slate-900/[0.03] via-slate-900/[0.01] to-transparent dark:from-white/[0.032] dark:via-white/[0.01] dark:to-transparent group-hover:border-indigo-500/[0.14] dark:group-hover:border-violet-300/[0.12] group-hover:from-indigo-500/[0.055] dark:group-hover:from-violet-400/[0.06]'
        }`}
      >
        {/* Crisp top luminous hairline along the glass step lip */}
        <motion.span
          aria-hidden="true"
          style={{ scaleX: reducedMotion ? 1 : lineScaleX }}
          className={`hidden md:block absolute top-0 left-1/2 -translate-x-1/2 h-px origin-center transition-all duration-500 rounded-full ${
            isActive
              ? 'w-28 bg-gradient-to-r from-transparent via-indigo-500/80 to-transparent dark:via-violet-300/85 opacity-100'
              : 'w-14 bg-gradient-to-r from-transparent via-slate-400/40 to-transparent dark:via-white/25 group-hover:w-20 group-hover:via-indigo-400/60 dark:group-hover:via-violet-300/50 opacity-75'
          }`}
        />

        {/* Delicate vertical luminous stem + glowing node dot physically tethering the step to its wave knot */}
        <div
          aria-hidden="true"
          className="hidden md:flex flex-col items-center -mt-[1px] mb-3.5"
        >
          <span
            className={`relative block w-2 h-2 rounded-full transition-all duration-500 ${
              isActive
                ? 'bg-indigo-600 dark:bg-white shadow-[0_0_0_4px_rgba(99,102,241,0.16)] dark:shadow-[0_0_12px_rgba(216,180,254,0.75),0_0_0_4px_rgba(196,181,253,0.16)] scale-110'
                : 'bg-slate-400/70 dark:bg-white/40 group-hover:bg-indigo-500 dark:group-hover:bg-violet-200 scale-90'
            }`}
          />
          <span
            className={`block w-px h-4 transition-colors duration-500 ${
              isActive
                ? 'bg-gradient-to-b from-indigo-500/70 to-transparent dark:from-violet-300/75 dark:to-transparent'
                : 'bg-gradient-to-b from-slate-400/35 to-transparent dark:from-white/20 dark:to-transparent'
            }`}
          />
        </div>

        {/* Mobile crisp horizontal indicator pill */}
        <div
          aria-hidden="true"
          className="md:hidden mb-3 flex items-center"
        >
          <motion.span
            style={{ scaleX: reducedMotion ? 1 : lineScaleX }}
            className={`block h-[2px] rounded-full origin-left transition-all duration-500 ${
              isActive
                ? 'w-9 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-400 dark:from-sky-300 dark:via-violet-300 dark:to-fuchsia-300'
                : 'w-5 bg-slate-400/50 dark:bg-white/25'
            }`}
          />
        </div>

        <motion.div
          style={reducedMotion ? undefined : { opacity: titleOpacity, y: titleY, scale: titleScale }}
          className="md:text-center will-change-transform"
        >
          <p className="md:hidden text-xs font-medium tracking-[0.1em] text-indigo-700/85 dark:text-indigo-300/85 tabular-nums mb-1">
            {item.year}
          </p>
          <h3
            className={`text-lg sm:text-[1.28rem] font-semibold tracking-[-0.022em] leading-snug mb-1 transition-colors duration-300 ${
              isActive
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-600 group-hover:text-slate-900 dark:text-zinc-300 dark:group-hover:text-white'
            }`}
          >
            {item.label}
          </h3>
        </motion.div>

        <motion.p
          style={reducedMotion ? undefined : { opacity: detailOpacity, y: detailY }}
          className={`text-sm sm:text-[0.93rem] leading-relaxed max-w-[240px] md:text-center md:mx-auto will-change-transform transition-colors duration-300 ${
            isActive
              ? 'text-slate-600 dark:text-zinc-300'
              : 'text-slate-500 group-hover:text-slate-700 dark:text-zinc-400 dark:group-hover:text-zinc-300'
          }`}
        >
          {item.detail}
        </motion.p>

        {linkedProjects.length > 0 && (
          <motion.div
            onClick={(e) => e.stopPropagation()}
            style={reducedMotion ? undefined : { opacity: linksOpacity, y: linksY }}
            className="mt-2.5 flex flex-wrap md:justify-center items-center gap-y-1 text-[13px] sm:text-sm will-change-transform"
          >
            {linkedProjects.map((proj, pIdx) => (
              <React.Fragment key={proj.slug}>
                <button
                  type="button"
                  onClick={() => onSelectProject(proj)}
                  className="group/proj inline-flex items-center gap-0.5 font-medium text-indigo-700 hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-white transition-colors whitespace-nowrap min-h-[36px] md:min-h-0 py-1 md:py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
                >
                  <span className="border-b border-transparent group-hover/proj:border-current transition-colors">
                    {linkedProjects.length === 1
                      ? proj.title
                      : getCompactProjectLabel(proj.title)}
                  </span>
                  <ArrowUpRight
                    size={13}
                    className="opacity-80 transition-transform duration-200 group-hover/proj:translate-x-0.5 group-hover/proj:-translate-y-0.5 group-hover/proj:opacity-100"
                  />
                </button>
                {pIdx < linkedProjects.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="mx-2 text-slate-400/70 dark:text-zinc-600 select-none"
                  >
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </motion.div>
        )}
      </motion.div>
    </li>
  );
};

const AboutSection: React.FC<AboutSectionProps> = ({
  id = 'about',
  projects,
  onSelectProject,
}) => {
  const { t, language } = useLanguage();
  const reducedMotion = Boolean(useReducedMotion());
  const aboutLines = t.about.lines(PROFILE.age);
  const timelineItems = t.about.timeline;
  const anchors = useMemo(() => getWaveYearAnchors(timelineItems.length), [timelineItems.length]);

  const sectionRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef<number>(reducedMotion ? 1 : 0);
  const autoRafRef = useRef<number>(0);
  const hasPlayedRef = useRef<boolean>(reducedMotion);

  const autoProgress = useMotionValue<number>(reducedMotion ? 1 : 0);
  const stageProgressBar = useTransform(autoProgress, [0, 1], [0, 1]);

  const [activeIdx, setActiveIdx] = useState<number>(reducedMotion ? timelineItems.length - 1 : 0);
  const [pulseSignal, setPulseSignal] = useState<{ index: number; nonce: number } | null>(null);
  const [hasCompleted, setHasCompleted] = useState<boolean>(reducedMotion);
  const [tbilisiTime, setTbilisiTime] = useState<string>(() => formatTbilisiTime(new Date()));

  useEffect(() => {
    const updateClock = () => setTbilisiTime(formatTbilisiTime(new Date()));
    const interval = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const stopAutoPlay = useCallback(() => {
    if (autoRafRef.current) {
      window.cancelAnimationFrame(autoRafRef.current);
      autoRafRef.current = 0;
    }
  }, []);

  const startAutoPlay = useCallback(() => {
    stopAutoPlay();
    if (reducedMotion) {
      progressRef.current = 1;
      autoProgress.set(1);
      setActiveIdx(timelineItems.length - 1);
      setHasCompleted(true);
      return;
    }

    hasPlayedRef.current = true;
    setHasCompleted(false);
    setActiveIdx(0);
    progressRef.current = 0;
    autoProgress.set(0);

    const startTime = performance.now();
    const step = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      const eased = easeAutoDrawProgress(elapsedSec, AUTO_DRAW_DURATION_SEC);
      progressRef.current = eased;
      autoProgress.set(eased);

      const headX = getDrawHeadX(eased);
      const nextIdx = getActiveIndexFromHeadX(headX, timelineItems.length);
      setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));

      if (elapsedSec < AUTO_DRAW_DURATION_SEC) {
        autoRafRef.current = window.requestAnimationFrame(step);
      } else {
        autoRafRef.current = 0;
        progressRef.current = 1;
        autoProgress.set(1);
        setActiveIdx(timelineItems.length - 1);
        setHasCompleted(true);
      }
    };

    autoRafRef.current = window.requestAnimationFrame(step);
  }, [autoProgress, reducedMotion, stopAutoPlay, timelineItems.length]);

  // Trigger the full left-to-right braided animation automatically when scrolled into view
  useEffect(() => {
    if (reducedMotion) {
      progressRef.current = 1;
      autoProgress.set(1);
      setHasCompleted(true);
      return;
    }

    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasPlayedRef.current) {
          startAutoPlay();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      stopAutoPlay();
    };
  }, [autoProgress, reducedMotion, startAutoPlay, stopAutoPlay]);

  // Clicking any year highlights it immediately and pulses its knot (fast-forwarding if clicked mid-draw)
  const handleSelectYear = (idx: number) => {
    setActiveIdx(idx);
    setPulseSignal((prev) => ({ index: idx, nonce: (prev?.nonce ?? 0) + 1 }));
    const minProgress = getProgressForYearAnchor(idx, timelineItems.length);
    if (progressRef.current < minProgress) {
      stopAutoPlay();
      hasPlayedRef.current = true;
      progressRef.current = minProgress;
      autoProgress.set(minProgress);
      if (minProgress >= 0.99) setHasCompleted(true);
    }
  };

  const projectsBySlug = useMemo(() => {
    const map = new Map<string, Project>();
    projects.forEach((p) => map.set(p.slug, p));
    return map;
  }, [projects]);

  const waveYears = useMemo(
    () =>
      timelineItems.map((item) => ({
        year: item.year,
        label: item.label,
      })),
    [timelineItems]
  );

  return (
    <section
      ref={sectionRef}
      id={id}
      data-testid="about-scroll-section"
      data-active-year={timelineItems[activeIdx]?.year ?? ''}
      data-autoplay-complete={hasCompleted ? 'true' : 'false'}
      className="relative py-10 sm:py-12 lg:py-14 scroll-mt-16 overflow-x-clip"
    >
      {/* Subtle diagonal ambient glow hugging the ascending ribbon trajectory */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-80 dark:opacity-100 bg-[radial-gradient(ellipse_44%_36%_at_18%_62%,rgba(99,102,241,0.055),transparent_72%),radial-gradient(ellipse_50%_40%_at_82%_40%,rgba(147,51,234,0.075),transparent_72%)] dark:bg-[radial-gradient(ellipse_42%_34%_at_16%_62%,rgba(56,189,248,0.065),transparent_72%),radial-gradient(ellipse_48%_38%_at_83%_38%,rgba(167,139,250,0.115),transparent_72%)]"
      />

      {/* Top Eyebrow Row + Left-Aligned Headline counter-balancing the ascending right-side climax */}
      <div className="relative max-w-7xl w-full mx-auto px-4 sm:px-6 mb-1 sm:mb-0">
        <DividerDraw className="mb-5 sm:mb-6" />

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, ease: EASE_SILK }}
          className="flex items-center justify-between gap-4 mb-4 sm:mb-5"
        >
          <h2 className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.14em] text-indigo-700 dark:text-indigo-300">
            {t.about.heading}
          </h2>
          {tbilisiTime && (
            <p className="inline-flex items-center gap-2 text-xs sm:text-[13px] text-slate-600 dark:text-zinc-400 tabular-nums whitespace-nowrap">
              <span
                aria-hidden="true"
                className="relative flex h-1.5 w-1.5 shrink-0"
              >
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500/70 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              <span>{t.about.kicker}</span>
              <span aria-hidden="true" className="text-slate-400/70 dark:text-zinc-600">
                ·
              </span>
              <span className="text-slate-900 dark:text-zinc-200 font-medium">
                {tbilisiTime}
              </span>
            </p>
          )}
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55, delay: 0.06, ease: EASE_SILK }}
          className="max-w-xl text-left space-y-1.5 md:mb-[-28px] relative z-10"
        >
          <p className="text-2xl sm:text-3xl lg:text-[2.45rem] font-semibold tracking-[-0.032em] text-slate-900 dark:text-white leading-[1.08] text-balance">
            {aboutLines[0]}
          </p>
          <p className="text-lg sm:text-xl lg:text-[1.42rem] font-medium tracking-[-0.02em] leading-[1.3] text-balance bg-gradient-to-r from-indigo-700 via-violet-700 to-slate-600 dark:from-sky-300 dark:via-violet-300 dark:to-zinc-300 bg-clip-text text-transparent">
            {aboutLines[1]}
          </p>
        </motion.div>
      </div>

      {/* Unified Ascending Wave + Tethered Architectural Glass Steps Stage */}
      <div className="relative w-full">
        <div className="relative w-full h-[175px] sm:h-[225px] md:h-[265px] lg:h-[300px] xl:h-[325px]">
          <WaveTimelineCanvas
            years={waveYears}
            activeIdx={activeIdx}
            progressRef={progressRef}
            pulseSignal={pulseSignal}
            onSelectYear={handleSelectYear}
            reducedMotion={reducedMotion}
          />
        </div>

        {/* 3 Full-Width Stepped Glass Columns anchored directly under 2024 / 2025 / 2026 */}
        <ol className="relative pointer-events-none w-full grid grid-cols-1 md:grid-cols-3 items-stretch gap-3 md:gap-0 px-4 sm:px-6 md:px-0 mt-1 md:-mt-[138px] lg:-mt-[154px] xl:-mt-[168px]">
          {timelineItems.map((item, idx) => {
            const linkedProjects = getTimelineProjectSlugs(item.year, item.projectSlug)
              .map((slug) => projectsBySlug.get(slug))
              .filter((p): p is Project => Boolean(p));

            return (
              <MilestoneColumn
                key={item.year}
                item={item}
                index={idx}
                anchorNx={anchors[idx]?.nx ?? 0.5}
                isActive={idx === activeIdx}
                progressValue={autoProgress}
                linkedProjects={linkedProjects}
                reducedMotion={reducedMotion}
                onSelectYear={handleSelectYear}
                onSelectProject={onSelectProject}
              />
            );
          })}
        </ol>
      </div>

      {/* Clean Minimal Footer Utility Row */}
      <div className="relative max-w-7xl w-full mx-auto px-4 sm:px-6">
        <div className="relative pt-4 sm:pt-5 border-t border-slate-400/15 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <motion.div
            aria-hidden="true"
            style={{ scaleX: reducedMotion ? 1 : stageProgressBar }}
            className="absolute -top-px left-0 right-0 h-px origin-left bg-gradient-to-r from-indigo-500/45 via-violet-500/50 to-fuchsia-400/40 dark:from-sky-300/35 dark:via-violet-300/45 dark:to-white/30"
          />

          <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
            <span className="text-slate-900 dark:text-zinc-200 font-medium">
              {t.about.learningNextLabel}:
            </span>{' '}
            {t.about.learningNext}
          </p>

          {!reducedMotion && hasCompleted && (
            <div className="flex items-center text-sm font-medium shrink-0">
              <button
                type="button"
                onClick={startAutoPlay}
                className="group min-h-[40px] inline-flex items-center gap-1.5 text-slate-600 hover:text-indigo-700 dark:text-zinc-400 dark:hover:text-white transition-colors whitespace-nowrap py-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
              >
                <RotateCcw
                  size={13.5}
                  className="transition-transform duration-300 group-hover:-rotate-45"
                />
                <span className="border-b border-transparent group-hover:border-current transition-colors">
                  {language === 'ka' ? 'თავიდან' : 'Replay'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
