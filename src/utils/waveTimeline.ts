export interface WaveStrandConfig {
  id: number;
  /** Signed vertical lane multiplier so strands fan cleanly wide top/bottom and cross through every year. */
  laneSign: number;
  /** Fraction of canvas half-height reached at the widest point between crossings. */
  ampRatio: number;
  /** Slight breathing frequency offset for living silk motion. */
  speed: number;
  /** Subtle secondary harmonic offset so strands don't collapse onto a single curve. */
  driftPhase: number;
  /** 0 = electric indigo, 0.5 = orchid violet, 1 = luminous magenta-white. */
  hueShift: number;
  /** Base ribbon stroke width in CSS px. */
  thickness: number;
  /** Subtle stagger so ribbons weave gracefully past each other as they draw from left. */
  headLag: number;
}

export interface WavePoint {
  x: number; // normalized [0, 1] across canvas width
  y: number; // offset from vertical center in px
  z: number; // depth [-1, 1] (+ front, - back)
}

export interface WaveYearAnchor {
  index: number;
  nx: number; // normalized horizontal position [0, 1]
}

/**
 * 5 bold, sculpted ribbons arranged to swing wide apart between milestones and
 * cross cleanly through every year node (wide -> cross 2024 -> wide -> cross 2025 -> wide -> cross 2026 -> wide).
 */
export const WAVE_STRANDS: readonly WaveStrandConfig[] = [
  { id: 0, laneSign: 1, ampRatio: 0.88, speed: 0.78, driftPhase: 0.0, hueShift: 0.92, thickness: 2.55, headLag: 0.0 },
  { id: 1, laneSign: -1, ampRatio: 0.72, speed: -0.68, driftPhase: 1.45, hueShift: 0.12, thickness: 2.15, headLag: 0.022 },
  { id: 2, laneSign: 1, ampRatio: 0.50, speed: 0.60, driftPhase: 2.65, hueShift: 0.56, thickness: 1.85, headLag: 0.042 },
  { id: 3, laneSign: -1, ampRatio: 0.92, speed: -0.56, driftPhase: 3.9, hueShift: 0.84, thickness: 2.35, headLag: 0.058 },
  { id: 4, laneSign: 1, ampRatio: 0.28, speed: 0.82, driftPhase: 5.1, hueShift: 0.28, thickness: 1.65, headLag: 0.072 },
];

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/**
 * Evenly positions the timeline years horizontally across the full-width wave
 * so they match the 3 aligned milestone columns beneath the canvas.
 */
export const getWaveYearAnchors = (count: number = 3): WaveYearAnchor[] => {
  if (count <= 1) return [{ index: 0, nx: 0.5 }];
  if (count === 3) {
    return [
      { index: 0, nx: 1 / 6 },
      { index: 1, nx: 0.5 },
      { index: 2, nx: 5 / 6 },
    ];
  }
  const margin = 0.16;
  const span = 1 - margin * 2;
  return Array.from({ length: count }, (_, index) => ({
    index,
    nx: margin + (index / (count - 1)) * span,
  }));
};

/**
 * Returns the vertical baseline fraction [0 = top, 1 = bottom] along an ascending
 * Apple-smooth stair curve: starts low on the left (2024), rises noticeably to the
 * middle (2025), and climbs higher on the right (2026) with gentle step easing.
 */
export const getBaselineYRatio = (nx: number): number => {
  const t = clamp01(nx);
  // Smooth ascending diagonal from lower-left (0.72) through center (0.50) to upper-right (0.28)
  const linear = 0.72 - 0.44 * t;
  // Gentle harmonic stair landings centered cleanly at 2024 (1/6), 2025 (1/2), and 2026 (5/6)
  // d/dt = -0.44 + 0.339 * cos(...) < 0 everywhere so the line strictly climbs upward
  const stepWave = 0.018 * Math.sin((t - 1 / 6) * Math.PI * 6);
  return linear + stepWave;
};

export const AUTO_DRAW_DURATION_SEC = 4.4;

/**
 * Smooth cinematic easing curve for automatic left-to-right playback once About
 * enters view. Moves swiftly across the wide arcs and adds subtle magnetic
 * breath/slowdown around 2024, 2025, and 2026 so each crossing lands with weight,
 * while staying strictly monotonic from 0 to 1.
 */
export const easeAutoDrawProgress = (
  elapsedSec: number,
  durationSec: number = AUTO_DRAW_DURATION_SEC
): number => {
  const t = clamp01(elapsedSec / Math.max(0.001, durationSec));
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  // Base ease-in-out sine blended with subtle triple-beat cadence around year knots
  const easeInOut = 0.5 - 0.5 * Math.cos(Math.PI * t);
  const base = 0.60 * t + 0.40 * easeInOut;
  // Strictly monotonic derivative: sin(6πt) term amplitude <= 0.016 keeps dp/dt > 0 everywhere
  const cadence = -0.014 * Math.sin(t * Math.PI * 6) * Math.sin(t * Math.PI);
  return clamp01(base + cadence);
};

/**
 * Returns the normalized X position of the traveling drawing tip as progress runs [0, 1].
 * Sweeps cleanly from the left edge (0) past the right edge (1.14).
 */
export const getDrawHeadX = (progress: number): number => {
  const p = clamp01(progress);
  return p * 1.14;
};

/**
 * Returns the target scroll/play progress in [0, 1] where a given milestone year
 * has completed its reveal behind the traveling wave tip.
 */
export const getProgressForYearAnchor = (index: number, count: number = 3): number => {
  const anchors = getWaveYearAnchors(count);
  const clampedIdx = Math.min(anchors.length - 1, Math.max(0, index));
  const targetHead = anchors[clampedIdx].nx + (clampedIdx === anchors.length - 1 ? 0.24 : 0.16);
  return clamp01(targetHead / 1.14);
};

/**
 * Returns the target normalized X position of the glowing convergence focal pinch
 * for a given progress t ∈ [0, 1].
 */
export const getFocusPinchX = (progress: number, count: number = 3): number => {
  const anchors = getWaveYearAnchors(count);
  if (anchors.length <= 1) return 0.5;
  const first = anchors[0].nx;
  const last = anchors[anchors.length - 1].nx;
  return first + clamp01(progress) * (last - first);
};

/**
 * Returns a strict 0 -> 1 reveal that stays completely invisible (0) until the
 * traveling wave actually reaches/passes the year knot, then blooms smoothly up.
 */
export const getMilestoneReveal = (headX: number, anchorNx: number): number => {
  return smoothstep(anchorNx - 0.005, anchorNx + 0.115, headX);
};

/**
 * Staggered sub-reveal helper so hairline -> heading -> description -> project links
 * cascade elegantly one after another after the wave crosses a year.
 */
export const getStaggeredReveal = (
  headX: number,
  anchorNx: number,
  delayOffset: number,
  span: number = 0.085
): number => {
  return smoothstep(anchorNx + delayOffset, anchorNx + delayOffset + span, headX);
};

/**
 * Returns the currently highlighted milestone index based on the traveling headX.
 */
export const getActiveIndexFromHeadX = (headX: number, count: number = 3): number => {
  const anchors = getWaveYearAnchors(count);
  let active = 0;
  for (let i = 0; i < anchors.length; i++) {
    if (headX >= anchors[i].nx - 0.015) {
      active = i;
    }
  }
  return active;
};

/**
 * Computes the braided pinch envelope multiplier at normalized horizontal coordinate nx.
 * Opens WIDE between every pair of year nodes and pinches sharply at each year crossing
 * so ribbons visibly go FAR -> CROSS -> FAR -> CROSS -> FAR -> CROSS.
 */
export const getBraidEnvelope = (
  nx: number,
  headX: number,
  count: number = 3
): number => {
  const anchors = getWaveYearAnchors(count);

  // Use a raised cosine locked exactly to the anchor spacing so crossings sit dead-center
  // at every year node and maximum openness sits dead-center between years.
  if (anchors.length === 3) {
    const first = anchors[0].nx;
    const spacing = anchors[1].nx - first; // 0.335
    const phase = ((nx - first) / spacing) * Math.PI;
    // |sin(phase)| is 0 at 2024, 2025, 2026 and 1.0 at the exact midpoints + edges!
    const lens = Math.pow(Math.abs(Math.sin(phase)), 0.85);
    const base = 0.045 + 0.955 * lens;
    const distToHead = Math.max(0, headX - nx);
    const headEase = 0.42 + 0.58 * smoothstep(0, 0.09, distToHead);
    return Math.max(0.03, base * headEase);
  }

  let nodePinch = 1.0;
  for (let i = 0; i < anchors.length; i++) {
    const d = Math.abs(nx - anchors[i].nx);
    const knot = 1 - Math.exp(-(d * d) / 0.012);
    nodePinch = Math.min(nodePinch, 0.06 + 0.94 * knot);
  }
  return Math.max(0.04, nodePinch);
};

/**
 * Legacy single-focus pinch envelope preserved for symmetry/unit stability.
 */
export const getPinchEnvelope = (nx: number, focusX: number): number => {
  const dist = Math.abs(nx - focusX);
  const narrow = 1 - Math.exp(-(dist * dist) / 0.024);
  const edgeBoost = 1 + Math.pow(dist * 1.15, 1.45) * 0.42;
  return (0.045 + 0.955 * narrow) * edgeBoost;
};

/**
 * Samples a single 3D harmonic wave strand across normalized X ∈ [0, 1].
 */
export const sampleWaveStrand = (
  strand: WaveStrandConfig,
  timeSec: number,
  focusX: number,
  halfHeightPx: number,
  pointerTilt: number = 0,
  sampleCount: number = 96
): WavePoint[] => {
  const pts: WavePoint[] = new Array<WavePoint>(sampleCount);
  const maxAmp = halfHeightPx * strand.ampRatio;
  const phase = strand.driftPhase + timeSec * strand.speed;

  for (let i = 0; i < sampleCount; i++) {
    const nx = i / (sampleCount - 1);
    const envelope = getPinchEnvelope(nx, focusX);
    const arg = (nx - focusX) * Math.PI * 2 + phase;
    const baseY = strand.laneSign * Math.sin(arg) * maxAmp * envelope;
    const zNorm = Math.max(-1, Math.min(1, Math.cos(arg + pointerTilt * 0.4)));
    pts[i] = { x: nx, y: baseY, z: zNorm };
  }
  return pts;
};

/**
 * Samples a progressive, auto-drawn ribbon extending from the left edge (nx = 0)
 * up to the strand's leading tip (headX - headLag).
 * Strands fan WIDE apart on the left, CROSS straight through 2024 swapping top/bottom,
 * fan WIDE apart between 2024-2025, CROSS through 2025 swapping again, fan WIDE between
 * 2025-2026, CROSS through 2026, and sweep WIDE off the right edge.
 */
export const sampleProgressiveStrand = (
  strand: WaveStrandConfig,
  timeSec: number,
  headX: number,
  halfHeightPx: number,
  pointerTilt: number = 0,
  sampleCount: number = 128,
  yearCount: number = 3,
  pointerPhase: number = 0
): WavePoint[] => {
  const strandHead = Math.min(1.0, Math.max(0, headX - strand.headLag));
  if (strandHead <= 0.002) return [];

  const count = Math.max(2, Math.ceil(sampleCount * strandHead));
  const pts: WavePoint[] = new Array<WavePoint>(count);
  const anchors = getWaveYearAnchors(yearCount);
  const first = anchors[0]?.nx ?? 0.165;
  const spacing = anchors.length >= 2 ? anchors[1].nx - first : 0.335;

  // Breathing motion keeps the silhouette lively while preserving crisp far -> cross symmetry
  const breath = Math.sin(timeSec * strand.speed * 1.1 + strand.driftPhase);
  const maxAmp = halfHeightPx * strand.ampRatio * (0.93 + 0.11 * breath);

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const nx = t * strandHead;

    // Signed sine locked to exact year anchors:
    // flips sign at every single year (0.165, 0.50, 0.835) so every ribbon truly CROSSES over!
    const crossArg = ((nx - first) / spacing) * Math.PI;
    const primaryArch = Math.sin(crossArg);
    const archMag = Math.abs(primaryArch);

    // Smooth Apple-style living silk ripple propagating along the wide arcs,
    // multiplied by archMag so crossing nodes remain razor-locked at y = 0!
    const travelingSilk =
      Math.sin(nx * 9.8 - timeSec * (1.72 + Math.abs(strand.speed) * 0.6) + strand.driftPhase + pointerPhase) * 0.115 +
      Math.sin(crossArg * 2 + timeSec * strand.speed * 1.1 + strand.driftPhase * 0.8) * 0.072;

    // Graceful springy convergence right at the moving tip while actively drawing
    const distToHead = Math.max(0, strandHead - nx);
    const tipTaper =
      strandHead < 0.99 ? 0.58 + 0.42 * smoothstep(0, 0.11, distToHead) : 1.0;

    // Smooth 3D hover tilt response
    const tiltFactor = 1 + pointerTilt * 0.14 * Math.cos(crossArg);

    const roundedArch = Math.sign(primaryArch) * Math.pow(archMag, 0.96);
    const rawY =
      strand.laneSign *
      maxAmp *
      (roundedArch + travelingSilk * archMag) *
      tipTaper *
      tiltFactor;
    const y = Math.tanh(rawY / Math.max(1, halfHeightPx * 1.35)) * halfHeightPx * 1.04;

    // Continuous 3D depth weave so ribbons genuinely cross over and under each other
    const zWave = Math.cos(
      crossArg + strand.driftPhase * 0.25 + Math.sin(timeSec * 0.55 + strand.driftPhase) * 0.35
    );
    const zNorm = Math.max(-1, Math.min(1, strand.laneSign * zWave));

    pts[i] = { x: nx, y: Number.isFinite(y) ? y : 0, z: Number.isFinite(zNorm) ? zNorm : 0 };
  }
  return pts;
};

/**
 * Extracts a contiguous sub-slice of points in [startNx, endNx] along a sampled ribbon
 * with exact linearly-interpolated endpoints so traveling light pulses and comet tails
 * glide silky-smooth with zero discrete sample-to-sample popping.
 */
export const sliceStrandWindow = (
  pts: WavePoint[],
  startNx: number,
  endNx: number
): WavePoint[] => {
  if (pts.length < 2 || endNx <= startNx) return [];
  const interp = (a: WavePoint, b: WavePoint, targetX: number): WavePoint => {
    const span = b.x - a.x;
    const t = span > 1e-9 ? clamp01((targetX - a.x) / span) : 0;
    return {
      x: targetX,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
    };
  };

  const out: WavePoint[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (b.x < startNx) continue;
    if (a.x > endNx) break;

    if (out.length === 0) {
      out.push(a.x < startNx ? interp(a, b, startNx) : a);
    }
    if (b.x <= endNx) {
      out.push(b);
    } else {
      out.push(interp(a, b, endNx));
      break;
    }
  }
  return out.length >= 2 ? out : [];
};

/**
 * Computes the vertical center offset of a milestone year node so it rides
 * gently on the primary harmonic wave without drifting out of frame.
 */
export const getYearNodeOffsetY = (
  nx: number,
  focusX: number,
  timeSec: number,
  halfHeightPx: number
): number => {
  const dist = Math.abs(nx - focusX);
  const pinch = Math.min(1, dist * 2.2);
  const wave = Math.sin(nx * Math.PI * 3.1 + timeSec * 0.72);
  return wave * halfHeightPx * 0.14 * pinch;
};
