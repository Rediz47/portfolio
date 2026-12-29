export const TIMELINE_PROJECT_MAP: Record<string, string[]> = {
  '2024': [],
  '2025': ['3d-car-showcase'],
  '2026': ['shuzebi', 'shuzebi-admin', 'visagex'],
};

/**
 * Resolves the ordered project slugs tied to a timeline year.
 */
export const getTimelineProjectSlugs = (year: string, fallbackSlug?: string): string[] => {
  const mapped = TIMELINE_PROJECT_MAP[year];
  if (mapped) {
    return mapped;
  }
  return fallbackSlug ? [fallbackSlug] : [];
};

/**
 * Returns a concise display label for a project link inside the timeline row.
 */
export const getCompactProjectLabel = (title: string): string => {
  if (title === 'Shuzebi Admin') return 'Admin';
  return title;
};

/**
 * Steps a milestone index by delta while clamping to valid bounds.
 */
export const getAdjacentMilestoneIndex = (
  current: number,
  delta: number,
  count: number
): number => {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(count - 1, current + delta));
};

/**
 * Calculates normalized horizontal rail progress in [0, 1] for an active milestone index.
 */
export const getRailProgress = (activeIndex: number, count: number): number => {
  if (count <= 1) return 1;
  return Math.max(0, Math.min(1, activeIndex / (count - 1)));
};

/**
 * Determines wipe direction (1 = forward/right, -1 = backward/left) between milestones.
 */
export const getTimelineDirection = (current: number, next: number): 1 | -1 =>
  next >= current ? 1 : -1;
