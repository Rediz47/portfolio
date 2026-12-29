export type RgbTuple = [number, number, number];

export const DEFAULT_FIBER_GLOW_COLOR = '#c8d3e3';

export const parseHexRgb = (hex: string): RgbTuple | null => {
  const cleaned = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(cleaned)) return null;
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned;
  const num = Number.parseInt(full, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
};

export const computeDerivedFiberColors = (
  glow: RgbTuple,
  lightMode: boolean
): { glow: RgbTuple; line: RgbTuple; secondary: RgbTuple } => {
  const secondary: RgbTuple = lightMode
    ? [glow[0] * 0.72, glow[1] * 0.72, glow[2] * 0.72]
    : [glow[0] * 0.8, glow[1] * 0.8, glow[2] * 0.8];
  const line: RgbTuple = lightMode
    ? [glow[0] * 0.86, glow[1] * 0.86, glow[2] * 0.86]
    : [
        glow[0] + (1 - glow[0]) * 0.72,
        glow[1] + (1 - glow[1]) * 0.72,
        glow[2] + (1 - glow[2]) * 0.72,
      ];
  return { glow: [...glow] as RgbTuple, line, secondary };
};

export const stepColorRgb = (
  current: RgbTuple,
  target: RgbTuple,
  dtSeconds: number,
  tauSeconds = 0.22
): { next: RgbTuple; settled: boolean } => {
  const safeTau = Math.max(0.01, tauSeconds);
  const safeDt = Math.max(0, dtSeconds);
  const alpha = 1 - Math.exp(-safeDt / safeTau);
  const next: RgbTuple = [
    current[0] + (target[0] - current[0]) * alpha,
    current[1] + (target[1] - current[1]) * alpha,
    current[2] + (target[2] - current[2]) * alpha,
  ];
  const maxDiff = Math.max(
    Math.abs(target[0] - next[0]),
    Math.abs(target[1] - next[1]),
    Math.abs(target[2] - next[2])
  );
  if (maxDiff < 0.001) {
    return { next: [...target] as RgbTuple, settled: true };
  }
  return { next, settled: false };
};
