import type { Project } from '../types';

export const FEATURED_PROJECT_ORDER = [
  'shuzebi',
  'visagex',
  'shuzebi-admin',
  '3d-car-showcase',
] as const;

export interface ShowcaseAccent {
  fiberColor: string;
  lightFiberColor: string;
  gradientBar: string;
  spotlight: string;
}

export const SHOWCASE_ACCENTS: Record<string, ShowcaseAccent> = {
  shuzebi: {
    fiberColor: '#c8d3e3',
    lightFiberColor: '#475569',
    gradientBar:
      'from-slate-700 via-slate-500 to-slate-400 dark:from-slate-400 dark:via-slate-200 dark:to-white',
    spotlight: 'rgba(200, 211, 227, 0.14)',
  },
  visagex: {
    fiberColor: '#8b5cf6',
    lightFiberColor: '#6d28d9',
    gradientBar: 'from-violet-600 via-[#8b5cf6] to-indigo-400',
    spotlight: 'rgba(139, 92, 246, 0.22)',
  },
  'shuzebi-admin': {
    fiberColor: '#c8d3e3',
    lightFiberColor: '#475569',
    gradientBar:
      'from-slate-700 via-slate-500 to-slate-400 dark:from-slate-400 dark:via-slate-200 dark:to-white',
    spotlight: 'rgba(200, 211, 227, 0.14)',
  },
  '3d-car-showcase': {
    fiberColor: '#e5484d',
    lightFiberColor: '#c81e2b',
    gradientBar: 'from-rose-500 via-[#e5484d] to-red-400',
    spotlight: 'rgba(229, 72, 77, 0.22)',
  },
};

export const getShowcaseAccent = (slug: string): ShowcaseAccent =>
  SHOWCASE_ACCENTS[slug] ?? SHOWCASE_ACCENTS.shuzebi;

/**
 * Wraps a carousel/showcase index safely across [0, total - 1].
 */
export const getWrappedProjectIndex = (
  currentIndex: number,
  delta: number,
  total: number
): number => {
  if (total <= 0) return 0;
  return (((currentIndex + delta) % total) + total) % total;
};

/**
 * Computes navigation direction (1 for forward, -1 for backward) between showcase items.
 */
export const getStepDirection = (
  fromIndex: number,
  toIndex: number,
  explicitDelta?: number
): 1 | -1 => {
  if (explicitDelta !== undefined && explicitDelta !== 0) {
    return explicitDelta > 0 ? 1 : -1;
  }
  return toIndex >= fromIndex ? 1 : -1;
};

/**
 * Extracts a clean display hostname from a project URL for the studio preview bar.
 */
export const extractHostname = (url?: string): string => {
  if (!url) return 'preview.local';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url.replace(/^https?:\/\//, '').split('/')[0] || 'preview.local';
  }
};

export const CLIP_FULL_INSET = 'inset(0% 0% 0% 0% round 16px)';
export const CLIP_VIEWPORT_FULL = 'inset(0% 0% 0% 0%)';

/**
 * Computes the directional rounded-aperture clip-path for the minimalist gallery slide transition.
 */
export const getShutterClipInitial = (direction: 1 | -1): string =>
  direction > 0
    ? 'inset(6% 0% 6% 100% round 22px)'
    : 'inset(6% 100% 6% 0% round 22px)';

/**
 * Computes the directional flush-corner clip-path inside the studio viewport shell.
 */
export const getViewportClipInitial = (direction: 1 | -1): string =>
  direction > 0 ? 'inset(4% 0% 4% 100%)' : 'inset(4% 100% 4% 0%)';

/**
 * Formats a zero-based project index into a two-digit editorial label ('01', '02', ...).
 */
export const formatProjectIndex = (index: number): string =>
  String(Math.max(1, index + 1)).padStart(2, '0');

/**
 * Maps a horizontal swipe gesture delta (px) to a showcase navigation step (-1, 0, or 1).
 */
export const getSwipeDelta = (deltaX: number, threshold = 48): -1 | 0 | 1 => {
  if (Math.abs(deltaX) < threshold) return 0;
  return deltaX < 0 ? 1 : -1;
};

/**
 * Orders projects for the homepage showcase while preserving any unexpected entries.
 */
export const orderFeaturedProjects = <T extends Pick<Project, 'slug'>>(
  projects: readonly T[],
  preferredOrder: readonly string[] = FEATURED_PROJECT_ORDER
): T[] => {
  const rank = new Map<string, number>();
  preferredOrder.forEach((slug, idx) => rank.set(slug, idx));

  return [...projects].sort((a, b) => {
    const rankA = rank.get(a.slug) ?? Number.MAX_SAFE_INTEGER;
    const rankB = rank.get(b.slug) ?? Number.MAX_SAFE_INTEGER;
    return rankA - rankB;
  });
};

export interface ProjectSourceLink {
  href: string;
  isDedicatedRepo: boolean;
  labelKey: 'sourceCode' | 'githubProfile';
}

/**
 * Resolves the source link honestly: uses repoUrl when a dedicated repository URL is configured,
 * otherwise falls back to the root GitHub profile with an accurate label.
 */
export const resolveProjectSourceLink = (
  project: Pick<Project, 'repoUrl' | 'githubUrl'>
): ProjectSourceLink => {
  const candidate = project.repoUrl?.trim();
  if (candidate && /^https?:\/\//i.test(candidate)) {
    return {
      href: candidate,
      isDedicatedRepo: true,
      labelKey: 'sourceCode',
    };
  }
  return {
    href: project.githubUrl,
    isDedicatedRepo: false,
    labelKey: 'githubProfile',
  };
};

/**
 * Returns the clamped [0, 1] progress ratio for the active project in the showcase rail.
 */
export const getShowcaseProgressRatio = (index: number, total: number): number => {
  if (total <= 0) return 0;
  const clamped = Math.min(Math.max(index, 0), total - 1);
  return (clamped + 1) / total;
};

