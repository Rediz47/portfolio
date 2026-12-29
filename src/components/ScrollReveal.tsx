import React, { useRef } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface RevealLineProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Slides typography up from behind a mask with a subtle editorial settle.
 * Measures intersection on the outer unclipped mask frame so Chromium never reports 0px clip intersection.
 */
export const RevealLine: React.FC<RevealLineProps> = ({
  children,
  delay = 0,
  className = '',
}) => {
  const maskRef = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(maskRef, { once: true, amount: 'some' });

  return (
    <span
      ref={maskRef}
      className={`block overflow-hidden pt-[0.14em] -mt-[0.14em] pb-[0.3em] -mb-[0.3em] ${className}`}
    >
      <motion.span
        className="block will-change-transform"
        initial={{ y: '115%', opacity: 0 }}
        animate={isInView ? { y: '0%', opacity: 1 } : { y: '115%', opacity: 0 }}
        transition={{ duration: 0.65, delay, ease: EASE_EXPO }}
      >
        {children}
      </motion.span>
    </span>
  );
};

interface DividerDrawProps {
  className?: string;
  delay?: number;
  origin?: 'left' | 'center' | 'right';
}

/**
 * Draws a crisp hairline divider across the layout when scrolled into view.
 */
export const DividerDraw: React.FC<DividerDrawProps> = ({
  className = '',
  delay = 0,
  origin = 'center',
}) => {
  const originClass =
    origin === 'left'
      ? 'origin-left'
      : origin === 'right'
        ? 'origin-right'
        : 'origin-center';

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.75, delay, ease: EASE_EXPO }}
      className={`h-px w-full ${originClass} bg-gradient-to-r from-transparent via-slate-500/35 dark:via-white/15 to-transparent ${className}`}
    />
  );
};

interface CurtainRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  direction?: 'up' | 'left' | 'right';
}

/**
 * Softly fades and settles media into place on scroll.
 */
export const CurtainReveal: React.FC<CurtainRevealProps> = ({
  children,
  delay = 0,
  className = '',
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.98 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={{ once: true, amount: 'some' }}
    transition={{ duration: 0.7, delay, ease: EASE_EXPO }}
    className={className}
  >
    {children}
  </motion.div>
);

interface ScrollTiltStageProps {
  children: React.ReactNode;
  className?: string;
  showSheen?: boolean;
}

/**
 * Subtle continuous scroll-linked drift and soft depth.
 */
export const ScrollTiltStage: React.FC<ScrollTiltStageProps> = ({
  children,
  className = '',
  showSheen = false,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.45 });

  const rotateX = useTransform(smooth, [0, 0.5, 1], [4, 0, -2]);
  const rotateY = useTransform(smooth, [0, 0.5, 1], [-3, 0, 2]);
  const y = useTransform(smooth, [0, 0.5, 1], [24, 0, -18]);
  const scale = useTransform(smooth, [0, 0.45, 1], [0.96, 1, 0.99]);
  const sheenX = useTransform(smooth, [0.1, 0.88], ['-120%', '260%']);

  return (
    <div ref={stageRef} className={className} style={{ perspective: 1200 }}>
      <motion.div
        style={{ rotateX, rotateY, y, scale }}
        className="relative w-full h-full will-change-transform"
      >
        {children}
        {showSheen && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl sm:rounded-3xl"
          >
            <motion.div
              style={{ x: sheenX }}
              className="absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 dark:via-white/15 to-transparent will-change-transform"
            />
          </div>
        )}
      </motion.div>
    </div>
  );
};

interface ScrollDriftTextProps {
  text: string;
  className?: string;
}

/**
 * Scrubs word-by-word opacity smoothly from muted to full contrast as you scroll past.
 */
export const ScrollWordReveal: React.FC<ScrollDriftTextProps> = ({ text, className = '' }) => {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 92%', 'end 60%'],
  });
  const words = text.split(' ');

  return (
    <p ref={ref} className={className}>
      {words.map((word, idx) => {
        const start = idx / words.length;
        const end = Math.min(1, start + 1 / Math.max(1, words.length * 0.85));
        return (
          <ScrollWord key={`${word}-${idx}`} word={word} progress={scrollYProgress} range={[start, end]} />
        );
      })}
    </p>
  );
};

interface ScrollWordProps {
  word: string;
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
  range: [number, number];
}

const ScrollWord: React.FC<ScrollWordProps> = ({ word, progress, range }) => {
  const opacity = useTransform(progress, range, [0.28, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <motion.span style={{ opacity, y }} className="inline-block mr-[0.28em] will-change-transform">
      {word}
    </motion.span>
  );
};
