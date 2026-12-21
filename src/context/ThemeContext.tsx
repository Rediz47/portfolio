import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export type ThemeMode = 'dark' | 'light';

type ThemeOrigin =
  | { x: number; y: number }
  | React.MouseEvent<HTMLElement>
  | undefined;

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: (origin?: ThemeOrigin) => void;
  setTheme: (mode: ThemeMode) => void;
}

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const REVEAL_DURATION = 900;
const REVEAL_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';

const getInitialTheme = (): ThemeMode => {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'dark';
};

const applyThemeClass = (mode: ThemeMode) => {
  const root = document.documentElement;
  if (mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  try {
    window.localStorage.setItem('theme', mode);
  } catch {
    // Ignore storage errors
  }
};

const resolveOrigin = (origin?: ThemeOrigin): { x: number; y: number } => {
  if (origin && 'currentTarget' in origin && origin.currentTarget) {
    const rect = origin.currentTarget.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }
  if (origin && 'x' in origin && 'y' in origin) {
    return { x: origin.x, y: origin.y };
  }
  return { x: window.innerWidth / 2, y: 0 };
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const transitionLockRef = useRef(false);

  useEffect(() => {
    applyThemeClass(theme);
  }, [theme]);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const toggleTheme = useCallback(
    (origin?: ThemeOrigin) => {
      const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const doc = document as DocumentWithViewTransition;

      if (
        typeof doc.startViewTransition !== 'function' ||
        prefersReducedMotion ||
        transitionLockRef.current
      ) {
        setThemeState(nextTheme);
        return;
      }

      const { x, y } = resolveOrigin(origin);
      const endRadius =
        Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) * 1.04;

      const root = document.documentElement;
      transitionLockRef.current = true;
      root.classList.add('theme-transitioning');

      try {
        const transition = doc.startViewTransition(() => {
          applyThemeClass(nextTheme);
          flushSync(() => {
            setThemeState(nextTheme);
          });
        });

        transition.ready
          .then(() => {
            root.animate(
              [
                {
                  clipPath: `circle(0px at ${x}px ${y}px)`,
                  opacity: 0.9,
                },
                {
                  clipPath: `circle(${endRadius * 0.55}px at ${x}px ${y}px)`,
                  opacity: 1,
                  offset: 0.5,
                },
                {
                  clipPath: `circle(${endRadius}px at ${x}px ${y}px)`,
                  opacity: 1,
                },
              ],
              {
                duration: REVEAL_DURATION,
                easing: REVEAL_EASING,
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // Animation skipped or cancelled by the browser
          });

        transition.finished
          .catch(() => {
            // Ignore aborted transitions
          })
          .finally(() => {
            root.classList.remove('theme-transitioning');
            transitionLockRef.current = false;
          });
      } catch {
        root.classList.remove('theme-transitioning');
        transitionLockRef.current = false;
        setThemeState(nextTheme);
      }
    },
    [theme]
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
