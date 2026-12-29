import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import type { Project } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import {
  extractHostname,
  formatProjectIndex,
  getShowcaseAccent,
  getShowcaseProgressRatio,
  getStepDirection,
  getSwipeDelta,
  getWrappedProjectIndex,
} from '../utils/showcase';
import { shouldPlayViewportVideo } from '../utils/mediaPerformance';

interface FeaturedShowcaseProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

const EASE_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];

const getStageSurfaceClass = (
  hasAlphaVideo: boolean,
  showVideo: boolean,
  imageKey: Project['imageKey'],
  isDark: boolean
): string => {
  if (hasAlphaVideo && showVideo) {
    return isDark ? 'bg-[#090a10]' : 'bg-[#e3e7ef]';
  }
  if (imageKey === 'panel') {
    return isDark ? 'bg-[#0b0d12]' : 'bg-white';
  }
  if (imageKey === 'shuzebi') {
    return 'bg-[#0a0a0a]';
  }
  return 'bg-[#070b14]';
};

const FeaturedShowcase: React.FC<FeaturedShowcaseProps> = ({ projects, onSelectProject }) => {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const headerInView = useInView(headerRef, { once: true, amount: 'some' });
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerStartXRef = useRef<number | null>(null);
  const swipeHandledRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const inViewRef = useRef<boolean>(false);
  const [[activeIndex, direction], setSelection] = useState<[number, 1 | -1]>([0, 1]);
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});
  const [readyVideos, setReadyVideos] = useState<Record<string, boolean>>({});
  const [canHoverTilt, setCanHoverTilt] = useState(false);

  // Smooth cursor-reactive sheen (no preserve-3d over <video> so Chromium never flickers layers)
  const rawPointerX = useMotionValue(0.5);
  const rawPointerY = useMotionValue(0.5);
  const smoothX = useSpring(rawPointerX, { stiffness: 180, damping: 24, mass: 0.4 });
  const smoothY = useSpring(rawPointerY, { stiffness: 180, damping: 24, mass: 0.4 });
  const glareX = useTransform(smoothX, [0, 1], [15, 85]);
  const glareY = useTransform(smoothY, [0, 1], [15, 85]);
  const specularGlare = useMotionTemplate`radial-gradient(420px circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.08), transparent 68%)`;

  const syncVideoPlayback = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const play = shouldPlayViewportVideo({
      canPlay: !prefersReducedMotion,
      isInView: inViewRef.current,
      isDocumentHidden: typeof document !== 'undefined' ? document.hidden : false,
    });
    if (play) {
      if (videoEl.paused) {
        videoEl.play().catch(() => {
          // Ignore autoplay policy rejection if browser blocks playback
        });
      }
    } else if (!videoEl.paused) {
      videoEl.pause();
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      inViewRef.current = true;
      syncVideoPlayback();
      return;
    }

    const viewObserver = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries.some((entry) => entry.isIntersecting);
        syncVideoPlayback();
      },
      { rootMargin: '140px 0px', threshold: 0.01 }
    );
    viewObserver.observe(el);

    const handleVisibility = () => syncVideoPlayback();
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      viewObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [syncVideoPlayback]);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHoverTilt(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [prefersReducedMotion]);

  const safeIndex = projects.length > 0 ? Math.min(activeIndex, projects.length - 1) : 0;
  const activeProject = projects[safeIndex];

  useEffect(() => {
    syncVideoPlayback();
  }, [activeProject?.video, activeProject?.videoAlpha, syncVideoPlayback]);

  if (projects.length === 0 || !activeProject) return null;

  const activeAccent = getShowcaseAccent(activeProject.slug);
  const activeAccentHex = isDark ? activeAccent.fiberColor : activeAccent.lightFiberColor;
  const progressRatio = getShowcaseProgressRatio(safeIndex, projects.length);
  const hasAlphaVideo = Boolean(activeProject.videoAlpha);
  const showVideo =
    (Boolean(activeProject.video) || hasAlphaVideo) &&
    !prefersReducedMotion &&
    !failedVideos[activeProject.slug];
  const stageSurfaceClass = getStageSurfaceClass(
    hasAlphaVideo,
    showVideo,
    activeProject.imageKey,
    isDark
  );
  const titleWords = activeProject.title.split(' ');
  const hostname = activeProject.liveUrl ? extractHostname(activeProject.liveUrl) : '';

  const selectIndex = (nextIdx: number, explicitDelta?: number) => {
    if (nextIdx === safeIndex) return;
    const dir = getStepDirection(safeIndex, nextIdx, explicitDelta);
    setSelection([nextIdx, dir]);
  };

  const handleStep = (delta: number) => {
    const nextIdx = getWrappedProjectIndex(safeIndex, delta, projects.length);
    selectIndex(nextIdx, delta);
  };

  const handleTabKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleStep(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handleStep(-1);
    }
  };

  const handleStageMouseMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!canHoverTilt || event.pointerType !== 'mouse') return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    rawPointerX.set(Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)));
    rawPointerY.set(Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)));
  };

  const handleStageMouseLeave = () => {
    rawPointerX.set(0.5);
    rawPointerY.set(0.5);
  };

  const handleStagePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    pointerStartXRef.current = event.clientX;
    swipeHandledRef.current = false;
  };

  const handleStagePointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (pointerStartXRef.current === null) return;
    const step = getSwipeDelta(event.clientX - pointerStartXRef.current);
    pointerStartXRef.current = null;
    if (step !== 0) {
      swipeHandledRef.current = true;
      handleStep(step);
    }
  };

  const handleStageClick = () => {
    if (swipeHandledRef.current) {
      swipeHandledRef.current = false;
      return;
    }
    onSelectProject(activeProject);
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="featured-work-heading"
      className="relative pt-20 pb-12 sm:pt-24 sm:pb-16 lg:pt-28 lg:pb-20 px-4 sm:px-8 lg:px-10 bg-transparent overflow-x-clip"
    >
      <div className="relative max-w-7xl mx-auto">
        {/* Clean Editorial Header with Animated Progress Hairline & Steppers */}
        <div
          ref={headerRef}
          className="relative mb-8 sm:mb-10 pb-4 flex items-end justify-between gap-4"
        >
          <div className="overflow-hidden py-1 -my-1">
            <motion.h2
              id="featured-work-heading"
              initial={prefersReducedMotion ? false : { y: '100%', opacity: 0 }}
              animate={
                prefersReducedMotion || headerInView
                  ? { y: '0%', opacity: 1 }
                  : { y: '100%', opacity: 0 }
              }
              transition={{ duration: 0.55, ease: EASE_SILK }}
              className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold text-slate-950 dark:text-white tracking-[-0.04em] leading-none"
            >
              {t.home.featuredHeading}
            </motion.h2>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div
              className="flex items-baseline gap-1 font-mono text-xs sm:text-sm tabular-nums select-none leading-none"
              aria-live="polite"
            >
              <span className="relative inline-block overflow-hidden text-right align-baseline">
                <span aria-hidden="true" className="invisible font-semibold select-none">
                  00
                </span>
                <motion.span
                  key={safeIndex}
                  initial={prefersReducedMotion ? false : { y: direction * 6, opacity: 0.25 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.18, ease: EASE_SILK }}
                  className="absolute inset-0 flex items-baseline justify-end font-semibold text-slate-950 dark:text-white"
                >
                  {formatProjectIndex(safeIndex)}
                </motion.span>
              </span>
              <span className="text-slate-500 dark:text-zinc-500">
                / {formatProjectIndex(projects.length - 1)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label={t.home.featuredPrevAria}
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-full border border-slate-900/15 hover:border-slate-900/35 dark:border-white/15 dark:hover:border-white/35 bg-transparent hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06] text-slate-900 dark:text-zinc-100 flex items-center justify-center transition-[background-color,border-color,transform] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label={t.home.featuredNextAria}
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-full border border-slate-900/15 hover:border-slate-900/35 dark:border-white/15 dark:hover:border-white/35 bg-transparent hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06] text-slate-900 dark:text-zinc-100 flex items-center justify-center transition-[background-color,border-color,transform] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Full-width hairline + live progress indicator */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-px bg-slate-900/12 dark:bg-white/10"
          />
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ scaleX: progressRatio }}
            transition={{ duration: 0.4, ease: EASE_SILK }}
            style={{ transformOrigin: 'left center', backgroundColor: activeAccentHex }}
            className="absolute inset-x-0 bottom-0 h-[1.5px] transition-colors duration-300"
          />
        </div>

        {/* Open Gallery 12-Column Showroom */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Editorial Column — keyed enter transition: zero overlap, zero blank flash */}
          <div className="order-2 lg:order-1 lg:col-span-5 relative flex flex-col justify-center lg:pr-4">
            <div className="min-h-[210px] sm:min-h-[235px] flex flex-col justify-center">
              <motion.div
                key={activeProject.slug}
                initial={prefersReducedMotion ? false : { opacity: 0.2, y: direction * 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: EASE_SILK }}
              >
                  {/* Unboxed Metadata Line */}
                  <div className="flex items-center gap-2.5 text-[13px] font-medium tracking-[0.015em] text-slate-600 dark:text-zinc-400">
                    <span
                      className="font-mono text-[12px] font-semibold tabular-nums"
                      style={{ color: activeAccentHex }}
                    >
                      {formatProjectIndex(safeIndex)}
                    </span>
                    <span aria-hidden="true" className="opacity-35">
                      /
                    </span>
                    <span className="truncate text-slate-800 dark:text-zinc-200">
                      {activeProject.role}
                    </span>
                    <span aria-hidden="true" className="opacity-35">
                      ·
                    </span>
                    <span className="font-mono text-[12px] tabular-nums shrink-0 text-slate-500 dark:text-zinc-500">
                      {activeProject.year}
                    </span>
                  </div>

                  {/* Display Title */}
                  <h3 className="mt-4 font-display text-[2.6rem] sm:text-[3.3rem] lg:text-[3.85rem] font-semibold tracking-[-0.045em] leading-[1.02] text-slate-950 dark:text-white flex flex-wrap gap-x-[0.24em]">
                    {titleWords.map((word, wIdx) => (
                      <span key={`${activeProject.slug}-${word}-${wIdx}`}>{word}</span>
                    ))}
                  </h3>

                  {/* Minimal Accent Hairline */}
                  <div
                    aria-hidden="true"
                    style={{ backgroundColor: activeAccentHex }}
                    className="mt-5 h-[1.5px] w-10"
                  />

                  {/* Crisp One-Line Summary */}
                  <p className="mt-5 max-w-[36ch] text-slate-700 dark:text-zinc-300 text-[1.05rem] sm:text-[1.12rem] leading-[1.58] font-normal">
                    {activeProject.description}
                  </p>

                  {/* Unboxed Tech Line */}
                  <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-medium text-slate-500 dark:text-zinc-400">
                    {activeProject.tech.slice(0, 3).map((item, idx) => (
                      <React.Fragment key={item}>
                        <span>{item}</span>
                        {idx < Math.min(3, activeProject.tech.length) - 1 && (
                          <span aria-hidden="true" className="opacity-45">
                            ·
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </motion.div>
            </div>

            {/* Primary & Secondary Action Row */}
            <div className="mt-7 sm:mt-9 flex flex-wrap items-center gap-4 sm:gap-7">
              <button
                type="button"
                onClick={() => onSelectProject(activeProject)}
                className="group relative overflow-hidden min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3 rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-zinc-100 text-[0.92rem] font-semibold tracking-[-0.01em] whitespace-nowrap shrink-0 flex-1 sm:flex-initial transition-[background-color,transform] active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <span>{t.home.featuredCaseStudy}</span>
                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>

              {activeProject.liveUrl && (
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative inline-flex items-center gap-1.5 py-2.5 text-[0.92rem] font-medium text-slate-700 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white transition-colors duration-200 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md"
                >
                  <span className="relative">
                    {t.home.featuredLiveDemo}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-px bg-slate-900/25 dark:bg-white/25"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-250 ease-out"
                      style={{ backgroundColor: activeAccentHex }}
                    />
                  </span>
                  <ExternalLink
                    size={14}
                    className="opacity-70 group-hover:opacity-100 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              )}
            </div>
          </div>

          {/* Right Media Column — Compositor-Stable Single-Elevation Gallery Frame */}
          <div className="order-1 lg:order-2 lg:col-span-7 flex justify-center lg:justify-end relative">
            <div
              ref={stageRef}
              onPointerMove={handleStageMouseMove}
              onPointerLeave={handleStageMouseLeave}
              className="w-full max-w-[680px]"
            >
              <div
                className={`relative rounded-[18px] sm:rounded-[22px] overflow-hidden border transition-colors duration-300 ${
                  isDark
                    ? 'bg-[#0b0c11] border-white/[0.12] shadow-[0_28px_64px_-24px_rgba(0,0,0,0.88)]'
                    : 'bg-white border-slate-900/[0.12] shadow-[0_24px_56px_-24px_rgba(15,23,42,0.22)]'
                }`}
              >
                {/* Minimal recessed browser bar */}
                <div
                  className={`flex items-center justify-between px-4 py-2.5 border-b ${
                    isDark
                      ? 'bg-white/[0.025] border-white/[0.08]'
                      : 'bg-slate-900/[0.025] border-slate-900/[0.07]'
                  }`}
                >
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isDark ? 'bg-white/20' : 'bg-slate-400/50'
                      }`}
                    />
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isDark ? 'bg-white/14' : 'bg-slate-400/35'
                      }`}
                    />
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isDark ? 'bg-white/10' : 'bg-slate-400/25'
                      }`}
                    />
                  </div>

                  {hostname && activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 font-mono text-[11px] transition-colors whitespace-nowrap ${
                        isDark
                          ? 'text-zinc-400 hover:text-white'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      <span>{hostname}</span>
                      <ArrowUpRight size={11} />
                    </a>
                  )}
                </div>

                {/* Flush Interactive Media Viewport — instant keyed enter with poster-backed video decode */}
                <button
                  type="button"
                  onClick={handleStageClick}
                  onPointerDown={handleStagePointerDown}
                  onPointerUp={handleStagePointerUp}
                  onPointerCancel={() => {
                    pointerStartXRef.current = null;
                  }}
                  aria-label={`${t.home.featuredCaseStudy}: ${activeProject.title}`}
                  className={`group relative block w-full overflow-hidden aspect-[16/10] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 select-none touch-pan-y isolate ${stageSurfaceClass}`}
                >
                  <motion.div
                    key={activeProject.slug}
                    initial={prefersReducedMotion ? false : { opacity: 0.25 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    style={{ backfaceVisibility: 'hidden', transform: 'translateZ(0)' }}
                    className={`absolute inset-0 w-full h-full ${stageSurfaceClass} ${
                      hasAlphaVideo && showVideo ? 'p-3 sm:p-5' : ''
                    } ${
                      activeProject.imageKey === 'shuzebi'
                        ? 'brightness-[1.18] contrast-[1.04]'
                        : ''
                    }`}
                  >
                    {/* Clean architectural floor plane strictly for transparent 3D device renders */}
                    {hasAlphaVideo && showVideo && (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%]"
                          style={{
                            background: isDark
                              ? 'linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.03) 45%, rgba(0,0,0,0.45) 100%)'
                              : 'linear-gradient(to bottom, transparent 0%, rgba(15,23,42,0.04) 45%, rgba(15,23,42,0.11) 100%)',
                          }}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[7%] w-[68%] h-8 rounded-full"
                          style={{
                            background: isDark
                              ? 'radial-gradient(ellipse at center, rgba(0,0,0,0.75) 0%, transparent 72%)'
                              : 'radial-gradient(ellipse at center, rgba(15,23,42,0.22) 0%, transparent 72%)',
                          }}
                        />
                      </>
                    )}

                    {/* Instant decoded poster fallback behind video so switching never flashes blank */}
                    {showVideo && !readyVideos[activeProject.slug] && (
                      <img
                        src={activeProject.videoPoster ?? activeProject.image}
                        alt=""
                        aria-hidden="true"
                        decoding="async"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className={`absolute inset-0 w-full h-full object-contain object-center ${
                          hasAlphaVideo ? 'p-3 sm:p-5' : ''
                        }`}
                      />
                    )}

                    {showVideo ? (
                      <video
                        ref={videoRef}
                        poster={activeProject.videoPoster ?? activeProject.image}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="auto"
                        aria-label={`${activeProject.title} live preview`}
                        onLoadedData={() => {
                          setReadyVideos((prev) =>
                            prev[activeProject.slug]
                              ? prev
                              : { ...prev, [activeProject.slug]: true }
                          );
                          syncVideoPlayback();
                        }}
                        onError={() =>
                          setFailedVideos((prev) => ({ ...prev, [activeProject.slug]: true }))
                        }
                        style={{ backfaceVisibility: 'hidden', transform: 'translateZ(0)' }}
                        className={`relative z-10 w-full h-full object-contain object-center transition-opacity duration-200 ${
                          readyVideos[activeProject.slug] ? 'opacity-100' : 'opacity-0'
                        }`}
                      >
                        {activeProject.videoAlpha && (
                          <source src={activeProject.videoAlpha} type="video/webm" />
                        )}
                        {activeProject.video && (
                          <source src={activeProject.video} type="video/mp4" />
                        )}
                      </video>
                    ) : (
                      <img
                        src={activeProject.image}
                        alt={`${activeProject.title} preview`}
                        loading="eager"
                        decoding="async"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain object-center transition-transform duration-300 ease-out group-hover:scale-[1.015]"
                      />
                    )}
                  </motion.div>

                  {/* Subtle mouse sheen isolated on top (only on non-video hover) */}
                  {canHoverTilt && !showVideo && (
                    <motion.div
                      aria-hidden="true"
                      style={{ background: specularGlare }}
                      className="pointer-events-none absolute inset-0 z-20"
                    />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Open Architectural Thumbnail Index Strip (No Nested Card Container, No layoutId Jitter) */}
        <div
          role="tablist"
          aria-label={t.home.featuredLabel}
          onKeyDown={handleTabKeyDown}
          className="mt-10 sm:mt-14 pt-6 border-t border-slate-900/12 dark:border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-7 sm:gap-x-6 lg:gap-y-6"
        >
          {projects.map((project, idx) => {
            const isActive = idx === safeIndex;
            const tabAccent = getShowcaseAccent(project.slug);
            const tabAccentHex = isDark ? tabAccent.fiberColor : tabAccent.lightFiberColor;
            return (
              <button
                key={`thumb-${project.slug}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectIndex(idx)}
                className="group relative text-left flex flex-col gap-3 pt-2.5 lg:pt-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
              >
                {/* Sliding active accent line: flush with section hairline on desktop, cleanly above thumbnail on mobile */}
                {isActive && (
                  <motion.span
                    layoutId="home-showcase-thumb-indicator"
                    transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                    style={{ backgroundColor: tabAccentHex }}
                    className="absolute inset-x-0 top-0 lg:-top-[25px] h-[2px]"
                  />
                )}

                <div
                  className={`relative w-full aspect-[16/10] rounded-lg overflow-hidden transition-[opacity,filter,box-shadow] duration-250 ${
                    isDark ? 'bg-zinc-900' : 'bg-slate-200/80'
                  } ${
                    isActive
                      ? 'opacity-100 ring-1 ring-slate-900/20 dark:ring-white/25'
                      : 'opacity-65 grayscale-[30%] group-hover:opacity-100 group-hover:grayscale-0'
                  }`}
                >
                  <img
                    src={project.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                <div className="min-w-0 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
                    <span
                      className="font-semibold transition-colors duration-200"
                      style={{ color: isActive ? tabAccentHex : undefined }}
                    >
                      <span
                        className={
                          isActive
                            ? ''
                            : isDark
                              ? 'text-zinc-500 group-hover:text-zinc-300'
                              : 'text-slate-500 group-hover:text-slate-700'
                        }
                      >
                        {formatProjectIndex(idx)}
                      </span>
                    </span>
                    <span className={isDark ? 'text-zinc-500' : 'text-slate-500'}>
                      {project.year}
                    </span>
                  </div>
                  <span
                    className={`text-[0.95rem] font-semibold tracking-[-0.015em] truncate transition-colors duration-200 ${
                      isActive
                        ? isDark
                          ? 'text-white'
                          : 'text-slate-950'
                        : isDark
                          ? 'text-zinc-400 group-hover:text-zinc-100'
                          : 'text-slate-600 group-hover:text-slate-950'
                    }`}
                  >
                    {project.title}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturedShowcase;
