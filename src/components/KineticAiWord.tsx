import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const EASE_HERO: [number, number, number, number] = [0.28, 0.78, 0.36, 1];
const EASE_SWEEP: [number, number, number, number] = [0.65, 0, 0.35, 1];

// 4-point slanted clip paths so the solid silk fill drains and pours cleanly
// in a single continuous left-to-right wave across A then I.
const CLIP_FULL = 'polygon(-18% 0%, 136% 0%, 118% 100%, -36% 100%)';
const CLIP_EMPTY_LEFT = 'polygon(-18% 0%, -18% 0%, -36% 100%, -36% 100%)';
const CLIP_EMPTY_RIGHT = 'polygon(136% 0%, 136% 0%, 118% 100%, 118% 100%)';

const SOLID_FILL_A =
  'text-transparent bg-clip-text animate-ai-silk bg-gradient-to-r from-indigo-900 via-violet-600 to-teal-700 dark:from-[#ede9fe] dark:via-[#c4b5fd] dark:to-[#99f6e4]';
const SOLID_FILL_I =
  'text-transparent bg-clip-text animate-ai-silk bg-gradient-to-r from-violet-700 via-sky-600 to-teal-700 dark:from-[#c4b5fd] dark:via-[#99f6e4] dark:to-[#a5b4fc]';

interface KineticAiWordProps {
  word: string;
}

interface MorphLetterProps {
  char: string;
  isWireframe: boolean;
  delay: number;
  fillClass: string;
  strokeClass: string;
}

const MorphLetter: React.FC<MorphLetterProps> = ({
  char,
  isWireframe,
  delay,
  fillClass,
  strokeClass,
}) => {
  const [fillClip, setFillClip] = useState(isWireframe ? CLIP_EMPTY_RIGHT : CLIP_FULL);

  useEffect(() => {
    if (isWireframe) {
      setFillClip(CLIP_EMPTY_RIGHT);
      return undefined;
    }
    setFillClip(CLIP_EMPTY_LEFT);
    let innerRaf = 0;
    const outerRaf = window.requestAnimationFrame(() => {
      innerRaf = window.requestAnimationFrame(() => {
        setFillClip(CLIP_FULL);
      });
    });
    return () => {
      window.cancelAnimationFrame(outerRaf);
      window.cancelAnimationFrame(innerRaf);
    };
  }, [isWireframe]);

  return (
    <span className="relative inline-grid place-items-center">
      {/* Hollow wireframe outline layer (exact same glyph metrics) */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isWireframe ? 1 : 0 }}
        transition={{
          duration: isWireframe ? 0.45 : 0.42,
          delay: isWireframe ? delay * 0.6 : delay + 0.52,
          ease: EASE_SWEEP,
        }}
        className={`col-start-1 row-start-1 inline-block pb-[0.06em] -mb-[0.06em] px-[0.03em] -mx-[0.03em] ${strokeClass}`}
      >
        {char}
      </motion.span>

      {/* Solid silk-gradient fill layer swept diagonally across the outline */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ clipPath: fillClip }}
        transition={
          fillClip === CLIP_EMPTY_LEFT
            ? { duration: 0 }
            : { duration: 0.92, delay, ease: EASE_SWEEP }
        }
        className={`col-start-1 row-start-1 inline-block pb-[0.06em] -mb-[0.06em] px-[0.03em] -mx-[0.03em] will-change-[clip-path] ${fillClass}`}
      >
        {char}
      </motion.span>
    </span>
  );
};

const KineticAiWord: React.FC<KineticAiWordProps> = ({ word }) => {
  const prefersReducedMotion = useReducedMotion();
  const [mode, setMode] = useState<'solid' | 'wireframe'>('solid');
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const waitMs = hasEntered ? 2800 : 1900;
    const timerId = window.setTimeout(() => {
      setHasEntered(true);
      setMode((prev) => (prev === 'solid' ? 'wireframe' : 'solid'));
    }, waitMs);
    return () => window.clearTimeout(timerId);
  }, [mode, hasEntered, prefersReducedMotion]);

  const handleToggle = () => {
    if (prefersReducedMotion) return;
    setHasEntered(true);
    setMode((prev) => (prev === 'solid' ? 'wireframe' : 'solid'));
  };

  if (prefersReducedMotion) {
    return (
      <span className={`inline-flex items-baseline pb-[0.06em] -mb-[0.06em] ${SOLID_FILL_A}`}>
        {word}
      </span>
    );
  }

  const letters = Array.from(word);
  const firstChar = letters[0] ?? 'A';
  const secondChar = letters[1] ?? 'I';
  const isWireframe = mode === 'wireframe';

  return (
    <motion.span
      aria-label={word}
      data-ai-style={mode}
      initial={{ y: '100%', opacity: 0, filter: 'blur(3px)' }}
      animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.68, delay: 0.72, ease: EASE_HERO }}
      onMouseEnter={handleToggle}
      onClick={handleToggle}
      className="relative inline-flex items-baseline font-display font-bold tracking-[-0.02em] gap-[0.02em] cursor-pointer select-none will-change-transform"
    >
      <MorphLetter
        char={firstChar}
        isWireframe={isWireframe}
        delay={0}
        fillClass={SOLID_FILL_A}
        strokeClass="ai-stroke-a"
      />
      <MorphLetter
        char={secondChar}
        isWireframe={isWireframe}
        delay={0.14}
        fillClass={SOLID_FILL_I}
        strokeClass="ai-stroke-i"
      />
    </motion.span>
  );
};

export default KineticAiWord;
