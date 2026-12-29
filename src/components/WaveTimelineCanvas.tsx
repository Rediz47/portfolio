import React, { useEffect, useRef } from 'react';
import {
  WAVE_STRANDS,
  getBaselineYRatio,
  getDrawHeadX,
  getMilestoneReveal,
  getWaveYearAnchors,
  sampleProgressiveStrand,
  sliceStrandWindow,
} from '../utils/waveTimeline';
import { getEffectiveCanvasPixelRatio } from '../utils/mediaPerformance';

export interface WaveYearItem {
  year: string;
  label: string;
}

interface WaveTimelineCanvasProps {
  years: WaveYearItem[];
  activeIdx: number;
  /** Auto-play progress in [0, 1] drawing the braided wave smoothly from left edge to right edge. */
  progressRef: React.MutableRefObject<number>;
  /** Incremented whenever a user clicks a year node to emit a luminous pulse ring. */
  pulseSignal?: { index: number; nonce: number } | null;
  onSelectYear: (index: number) => void;
  reducedMotion: boolean;
  className?: string;
}

const readBackgroundRgb = (isDark: boolean): string => {
  try {
    const raw = getComputedStyle(document.body).backgroundColor;
    const match = raw.match(/\d+(\.\d+)?/g);
    if (match && match.length >= 3) {
      return `${Math.round(Number(match[0]))}, ${Math.round(Number(match[1]))}, ${Math.round(Number(match[2]))}`;
    }
  } catch {
    // fallback below
  }
  return isDark ? '10, 10, 10' : '207, 213, 223';
};

interface HitTarget {
  index: number;
  x: number;
  y: number;
  r: number;
}

interface ClickPulse {
  index: number;
  age: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: 'violet' | 'indigo' | 'white';
}

const WaveTimelineCanvas: React.FC<WaveTimelineCanvasProps> = ({
  years,
  activeIdx,
  progressRef,
  pulseSignal = null,
  onSelectYear,
  reducedMotion,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const yearsRef = useRef<WaveYearItem[]>(years);
  const activeIdxRef = useRef<number>(activeIdx);
  const onSelectYearRef = useRef(onSelectYear);

  yearsRef.current = years;
  activeIdxRef.current = activeIdx;
  onSelectYearRef.current = onSelectYear;

  const stateRef = useRef({
    timeSec: 0,
    renderedProgress: reducedMotion ? 1 : progressRef.current,
    pointerTilt: 0,
    targetTilt: 0,
    pointerPhase: 0,
    targetPhase: 0,
    hoverIdx: -1,
    visible: true,
    isDark: true,
    bgRgb: '10, 10, 10',
    hitTargets: [] as HitTarget[],
    clickPulses: [] as ClickPulse[],
    sparks: [] as SparkParticle[],
    crossedMask: [false, false, false] as boolean[],
  });

  useEffect(() => {
    if (!pulseSignal) return;
    stateRef.current.clickPulses.push({ index: pulseSignal.index, age: 0 });
    if (stateRef.current.clickPulses.length > 4) {
      stateRef.current.clickPulses.shift();
    }
  }, [pulseSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const st = stateRef.current;
    st.isDark = document.documentElement.classList.contains('dark');
    st.bgRgb = readBackgroundRgb(st.isDark);
    if (reducedMotion) {
      st.renderedProgress = 1;
    }
    const bodyFont = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
    const anchors = getWaveYearAnchors(Math.max(1, yearsRef.current.length));

    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastNow = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const isCompact = rect.width < 640;
      const dpr = getEffectiveCanvasPixelRatio(window.devicePixelRatio || 1, isCompact ? 1.25 : 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      if (!isCompact) {
        ctx.imageSmoothingQuality = 'high';
      }
      drawFrame();
    };

    const spawnBurst = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = 26 + Math.random() * 54;
        const r = Math.random();
        st.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed * 0.78,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.55,
          size: 2.2 + Math.random() * 2.8,
          hue: r < 0.35 ? 'white' : r < 0.7 ? 'violet' : 'indigo',
        });
      }
    };

    const yOnCurve = (nx: number, offsetY: number = 0): number => {
      const base = getBaselineYRatio(nx) * height;
      return Math.min(height - 10, Math.max(10, base + offsetY));
    };

    // True Catmull-Rom -> Cubic Bezier spline for buttery C1 curve continuity along the ascending stair path
    const drawStrandPath = (pts: { x: number; y: number }[]) => {
      const n = pts.length;
      if (n < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x * width, yOnCurve(pts[0].x, pts[0].y));
      if (n === 2) {
        ctx.lineTo(pts[1].x * width, yOnCurve(pts[1].x, pts[1].y));
        return;
      }
      const tension = 0.5;
      for (let i = 0; i < n - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(n - 1, i + 2)];

        const x0 = p0.x * width;
        const y0 = yOnCurve(p0.x, p0.y);
        const x1 = p1.x * width;
        const y1 = yOnCurve(p1.x, p1.y);
        const x2 = p2.x * width;
        const y2 = yOnCurve(p2.x, p2.y);
        const x3 = p3.x * width;
        const y3 = yOnCurve(p3.x, p3.y);

        const cp1x = x1 + ((x2 - x0) * tension) / 3;
        const cp1y = y1 + ((y2 - y0) * tension) / 3;
        const cp2x = x2 - ((x3 - x1) * tension) / 3;
        const cp2y = y2 - ((y3 - y1) * tension) / 3;

        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x2, y2);
      }
    };

    const drawFrame = () => {
      if (width <= 0 || height <= 0) return;
      const isDark = st.isDark;
      const bgRgb = st.bgRgb;
      const isCompact = width < 640;
      // Balanced amplitude so wide silk arches breathe freely without clipping low-left or high-right
      const halfH = height * (isCompact ? 0.20 : 0.235);
      const effectiveProgress = reducedMotion ? 1 : st.renderedProgress;
      const headX = getDrawHeadX(effectiveProgress);
      const clampedHeadX = Math.min(1, Math.max(0, headX));
      const headPx = clampedHeadX * width;
      const headPy = getBaselineYRatio(clampedHeadX) * height;

      ctx.clearRect(0, 0, width, height);
      st.hitTargets = [];

      // 1. Whisper-subtle ascending stair guide line rising left -> right
      const guideSteps = 64;
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.055)' : 'rgba(15, 23, 42, 0.075)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= guideSteps; i++) {
        const nx = i / guideSteps;
        const gx = nx * width;
        const gy = getBaselineYRatio(nx) * height;
        if (i === 0) ctx.moveTo(gx, gy);
        else ctx.lineTo(gx, gy);
      }
      ctx.stroke();

      // 2. Soft atmospheric glow climbing smoothly with the leading crossing point
      if (headX > 0.01 && headX < 1.13) {
        const auraFade = headX > 0.9 ? Math.max(0, 1 - (headX - 0.9) / 0.22) : 1;
        if (auraFade > 0.01) {
          const auraCenterX = Math.min(width, Math.max(0, headPx));
          const auraR = Math.min(width * 0.28, height * 0.44);
          const aura = ctx.createRadialGradient(auraCenterX, headPy, 4, auraCenterX, headPy, auraR);
          if (isDark) {
            aura.addColorStop(0, `rgba(216, 180, 254, ${0.24 * auraFade})`);
            aura.addColorStop(0.38, `rgba(139, 92, 246, ${0.11 * auraFade})`);
            aura.addColorStop(0.74, `rgba(99, 102, 241, ${0.03 * auraFade})`);
            aura.addColorStop(1, 'rgba(99, 102, 241, 0)');
          } else {
            aura.addColorStop(0, `rgba(124, 58, 237, ${0.14 * auraFade})`);
            aura.addColorStop(0.45, `rgba(79, 70, 229, ${0.05 * auraFade})`);
            aura.addColorStop(1, 'rgba(79, 70, 229, 0)');
          }
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(auraCenterX, headPy, auraR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. 5 Apple-style satin silk ribbons with smooth Catmull-Rom cubic Bezier splines
      const sampleCount = isCompact ? 48 : 120;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Pre-sample every strand so we can depth-sort & render continuous optical pulses
      const sampled = WAVE_STRANDS.map((strand) => {
        const pts = sampleProgressiveStrand(
          strand,
          st.timeSec,
          headX,
          halfH,
          st.pointerTilt,
          sampleCount,
          anchors.length,
          st.pointerPhase
        );
        let zSum = 0;
        for (let i = 0; i < pts.length; i++) zSum += pts[i].z;
        const avgZ = pts.length > 0 ? zSum / pts.length : 0;
        return { strand, pts, avgZ };
      }).filter((entry) => entry.pts.length >= 2);

      // Sort back-to-front using live 3D wave depth so ribbons organically weave
      sampled.sort((a, b) => a.avgZ - b.avgZ);

      // Build smooth iridescent Apple-inspired gradient palettes (no harsh clipped neon)
      const makeSilkGradient = (
        hueShift: number,
        alphaMul: number
      ): CanvasGradient => {
        // Diagonal gradient tracking the ascending bottom-left -> top-right silk trajectory
        const g = ctx.createLinearGradient(0, height * 0.78, width, height * 0.22);
        const a = Math.min(1, Math.max(0, alphaMul));
        if (isDark) {
          if (hueShift > 0.8) {
            // Luminous rose -> lavender -> orchid pearl
            g.addColorStop(0, `rgba(129, 140, 248, ${a})`);
            g.addColorStop(0.35, `rgba(192, 132, 252, ${a})`);
            g.addColorStop(0.7, `rgba(240, 171, 252, ${a})`);
            g.addColorStop(1, `rgba(251, 207, 232, ${a * 0.96})`);
          } else if (hueShift > 0.45) {
            // Soft violet -> periwinkle -> ice lavender
            g.addColorStop(0, `rgba(99, 102, 241, ${a})`);
            g.addColorStop(0.42, `rgba(167, 139, 250, ${a})`);
            g.addColorStop(0.78, `rgba(196, 181, 253, ${a})`);
            g.addColorStop(1, `rgba(147, 197, 253, ${a})`);
          } else if (hueShift >= 0.22) {
            // Apple Intelligence ice cyan -> sky blue -> aqua pearl
            g.addColorStop(0, `rgba(56, 189, 248, ${a})`);
            g.addColorStop(0.48, `rgba(103, 232, 249, ${a})`);
            g.addColorStop(0.85, `rgba(165, 243, 252, ${a})`);
            g.addColorStop(1, `rgba(129, 140, 248, ${a})`);
          } else {
            // Deep cobalt -> electric blue -> violet
            g.addColorStop(0, `rgba(96, 165, 250, ${a})`);
            g.addColorStop(0.45, `rgba(129, 140, 248, ${a})`);
            g.addColorStop(0.8, `rgba(168, 85, 247, ${a})`);
            g.addColorStop(1, `rgba(192, 132, 252, ${a})`);
          }
        } else {
          if (hueShift > 0.8) {
            g.addColorStop(0, `rgba(79, 70, 229, ${a})`);
            g.addColorStop(0.45, `rgba(147, 51, 234, ${a})`);
            g.addColorStop(0.85, `rgba(192, 38, 211, ${a})`);
            g.addColorStop(1, `rgba(219, 39, 119, ${a * 0.9})`);
          } else if (hueShift > 0.45) {
            g.addColorStop(0, `rgba(67, 56, 202, ${a})`);
            g.addColorStop(0.5, `rgba(109, 40, 217, ${a})`);
            g.addColorStop(1, `rgba(79, 70, 229, ${a})`);
          } else if (hueShift >= 0.22) {
            g.addColorStop(0, `rgba(2, 132, 199, ${a})`);
            g.addColorStop(0.5, `rgba(13, 148, 136, ${a})`);
            g.addColorStop(1, `rgba(37, 99, 235, ${a})`);
          } else {
            g.addColorStop(0, `rgba(37, 99, 235, ${a})`);
            g.addColorStop(0.5, `rgba(67, 56, 202, ${a})`);
            g.addColorStop(1, `rgba(124, 58, 237, ${a})`);
          }
        }
        return g;
      };

      ctx.save();
      // Normal source-over blending preserves pristine anti-aliased edge gradients
      // (avoiding RGB channel clipping / crunchy stair-stepping from 'lighter'!)
      ctx.globalCompositeOperation = 'source-over';

      for (const { strand, pts, avgZ } of sampled) {
        const depthFactor = 0.88 + 0.14 * avgZ;
        const isMagenta = strand.hueShift > 0.8;
        const isViolet = strand.hueShift > 0.45 && !isMagenta;
        const isCyan = strand.hueShift >= 0.22 && strand.hueShift <= 0.45;
        const midRgb = isDark
          ? isMagenta
            ? '232, 165, 255'
            : isViolet
              ? '177, 152, 255'
              : isCyan
                ? '116, 235, 252'
                : '139, 158, 255'
          : isMagenta
            ? '147, 51, 234'
            : isViolet
              ? '109, 40, 217'
              : isCyan
                ? '14, 116, 144'
                : '67, 56, 202';

        drawStrandPath(pts);

        // Pass A: Soft wide atmospheric silk aura (smooth Gaussian-like falloff)
        ctx.strokeStyle = makeSilkGradient(
          strand.hueShift,
          (isDark ? 0.10 : 0.065) * depthFactor
        );
        ctx.lineWidth = strand.thickness * (isDark ? 6.4 : 4.6) * depthFactor;
        ctx.stroke();

        // Pass B: Smooth velvet inner sheath
        ctx.strokeStyle = makeSilkGradient(
          strand.hueShift,
          (isDark ? 0.22 : 0.16) * depthFactor
        );
        ctx.lineWidth = strand.thickness * (isDark ? 2.9 : 2.35) * depthFactor;
        ctx.stroke();

        // Pass C: Primary Apple satin ribbon body (anti-aliased, rich, silky!)
        ctx.strokeStyle = makeSilkGradient(
          strand.hueShift,
          (isDark ? 0.90 : 0.82) * depthFactor
        );
        ctx.lineWidth = Math.max(1.5, strand.thickness * depthFactor);
        ctx.stroke();

        // Pass D: Subtle pearl specular sheen nestled smoothly inside the ribbon
        if (isDark) {
          ctx.strokeStyle = `rgba(255, 253, 255, ${0.52 * depthFactor})`;
          ctx.lineWidth = Math.max(1.05, strand.thickness * 0.48 * depthFactor);
          ctx.stroke();
        }

        // Pass E: Silky continuous light sheen gliding along each drawn ribbon
        if (!reducedMotion) {
          const tipNx = pts[pts.length - 1].x;
          if (tipNx > 0.22) {
            const pulseSpeed = 0.19 + (strand.id % 3) * 0.038;
            const pulseSpan = isCompact ? 0.16 : 0.145;
            const rawPhase = ((st.timeSec * pulseSpeed + strand.id * 0.29) % 1.42) - 0.15;
            const pStart = Math.max(0, rawPhase - pulseSpan);
            const pEnd = Math.min(tipNx, rawPhase);
            if (pEnd - pStart > 0.025) {
              const seg = sliceStrandWindow(pts, pStart, pEnd);
              if (seg.length >= 2) {
                const s0 = seg[0];
                const s1 = seg[seg.length - 1];
                const pulseGrad = ctx.createLinearGradient(
                  s0.x * width,
                  yOnCurve(s0.x, s0.y),
                  s1.x * width,
                  yOnCurve(s1.x, s1.y)
                );
                pulseGrad.addColorStop(0, `rgba(${midRgb}, 0)`);
                pulseGrad.addColorStop(
                  0.52,
                  isDark ? `rgba(${midRgb}, 0.45)` : `rgba(${midRgb}, 0.34)`
                );
                pulseGrad.addColorStop(
                  0.82,
                  isDark ? 'rgba(255, 255, 255, 0.88)' : `rgba(255, 255, 255, 0.72)`
                );
                pulseGrad.addColorStop(1, `rgba(${midRgb}, 0)`);

                drawStrandPath(seg);
                ctx.strokeStyle = pulseGrad;
                ctx.lineWidth = Math.max(1.5, strand.thickness * 1.15);
                ctx.stroke();
              }
            }
          }
        }

        // Smooth curved luminous tip glow while actively drawing
        const tip = pts[pts.length - 1];
        if (tip.x > 0.008 && tip.x < 0.992) {
          const tailSeg = sliceStrandWindow(pts, Math.max(0, tip.x - 0.12), tip.x);
          const tipX = tip.x * width;
          const tipY = yOnCurve(tip.x, tip.y);
          if (tailSeg.length >= 2) {
            const t0 = tailSeg[0];
            const cometGrad = ctx.createLinearGradient(
              t0.x * width,
              yOnCurve(t0.x, t0.y),
              tipX,
              tipY
            );
            cometGrad.addColorStop(0, `rgba(${midRgb}, 0)`);
            cometGrad.addColorStop(0.55, isDark ? `rgba(${midRgb}, 0.46)` : `rgba(${midRgb}, 0.34)`);
            cometGrad.addColorStop(1, isDark ? 'rgba(255, 255, 255, 0.92)' : `rgba(${midRgb}, 0.92)`);
            drawStrandPath(tailSeg);
            ctx.strokeStyle = cometGrad;
            ctx.lineWidth = strand.thickness * 1.45;
            ctx.stroke();
          }

          const tipR = isCompact ? 11 : 15;
          const tipGlow = ctx.createRadialGradient(tipX, tipY, 0.8, tipX, tipY, tipR);
          tipGlow.addColorStop(0, isDark ? 'rgba(255, 255, 255, 0.95)' : `rgba(${midRgb}, 0.92)`);
          tipGlow.addColorStop(0.32, isDark ? `rgba(${midRgb}, 0.48)` : `rgba(${midRgb}, 0.3)`);
          tipGlow.addColorStop(1, `rgba(${midRgb}, 0)`);
          ctx.fillStyle = tipGlow;
          ctx.beginPath();
          ctx.arc(tipX, tipY, tipR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Soft feathered bokeh motes drifting smoothly out from each crossing
      for (const sp of st.sparks) {
        const lifeT = sp.life / sp.maxLife;
        const fade = Math.sin(lifeT * Math.PI) * (1 - lifeT * 0.4);
        const alpha = fade * (isDark ? 0.52 : 0.34);
        const moteRgb =
          sp.hue === 'white'
            ? isDark
              ? '255, 255, 255'
              : '79, 70, 229'
            : sp.hue === 'violet'
              ? isDark
                ? '216, 180, 254'
                : '124, 58, 237'
              : isDark
                ? '147, 197, 253'
                : '67, 56, 202';
        const r = sp.size * (0.85 + lifeT * 0.45);
        const mote = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, r * 2.1);
        mote.addColorStop(0, `rgba(${moteRgb}, ${alpha})`);
        mote.addColorStop(0.45, `rgba(${moteRgb}, ${alpha * 0.42})`);
        mote.addColorStop(1, `rgba(${moteRgb}, 0)`);
        ctx.fillStyle = mote;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, r * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Soft Apple-glass luminous crossing bloom at each ascending year node
      const items = yearsRef.current;
      for (let i = 0; i < anchors.length; i++) {
        const anchor = anchors[i];
        const x = anchor.nx * width;
        const knotY = getBaselineYRatio(anchor.nx) * height;
        const reveal = getMilestoneReveal(headX, anchor.nx);
        if (reveal <= 0.01) continue;
        const flareAlpha =
          Math.sin(Math.min(1, reveal) * Math.PI) * 0.58 + (i === activeIdxRef.current ? 0.24 : 0.12);
        const flareR = isCompact ? 28 : 44;
        const flare = ctx.createRadialGradient(x, knotY, 1.0, x, knotY, flareR);
        if (isDark) {
          flare.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.88, flareAlpha)})`);
          flare.addColorStop(0.28, `rgba(196, 181, 253, ${Math.min(0.45, flareAlpha * 0.5)})`);
          flare.addColorStop(0.65, `rgba(129, 140, 248, ${Math.min(0.16, flareAlpha * 0.2)})`);
          flare.addColorStop(1, 'rgba(129, 140, 248, 0)');
        } else {
          flare.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.82, flareAlpha * 0.72)})`);
          flare.addColorStop(0.32, `rgba(124, 58, 237, ${Math.min(0.28, flareAlpha * 0.34)})`);
          flare.addColorStop(1, 'rgba(79, 70, 229, 0)');
        }
        ctx.fillStyle = flare;
        ctx.beginPath();
        ctx.arc(x, knotY, flareR, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // 6. Ascending year nodes & labels — strictly hidden until the ribbons CROSS each year!
      for (let i = 0; i < anchors.length; i++) {
        const anchor = anchors[i];
        const item = items[i];
        if (!item) continue;

        const x = anchor.nx * width;
        const y = getBaselineYRatio(anchor.nx) * height;
        const reveal = getMilestoneReveal(headX, anchor.nx);
        const isActive = i === activeIdxRef.current;
        const isHovered = i === st.hoverIdx;

        // Always keep hit target so user can click ahead if desired
        const baseFontSize = isCompact ? (isActive ? 20 : 15) : isActive || isHovered ? 34 : 25;
        const labelY = isCompact ? y - (isActive ? 34 : 30) : y - (isActive ? 48 : 42);
        st.hitTargets.push({
          index: i,
          x,
          y: (y + labelY) * 0.5,
          r: isCompact ? 42 : 64,
        });

        // Nothing visible before the ribbons actually cross this year!
        if (reveal <= 0.004) continue;

        // Double expanding ripple ring right as the crossing ignites
        if (reveal > 0.01 && reveal < 0.99) {
          const p = Math.min(1, reveal);
          const pulseAlpha = Math.sin(p * Math.PI) * (isDark ? 0.80 : 0.52);
          const pulseR = (isCompact ? 10 : 14) + p * (isCompact ? 34 : 54);
          ctx.strokeStyle = isDark
            ? `rgba(233, 213, 255, ${pulseAlpha})`
            : `rgba(109, 40, 217, ${pulseAlpha})`;
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.arc(x, y, pulseR, 0, Math.PI * 2);
          ctx.stroke();

          if (p > 0.15) {
            const innerP = (p - 0.15) / 0.85;
            const innerAlpha = Math.sin(innerP * Math.PI) * (isDark ? 0.45 : 0.30);
            ctx.strokeStyle = isDark
              ? `rgba(167, 139, 250, ${innerAlpha})`
              : `rgba(79, 70, 229, ${innerAlpha})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(x, y, 8 + innerP * (isCompact ? 22 : 34), 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Manual click pulse ring
        for (const cp of st.clickPulses) {
          if (cp.index !== i) continue;
          const p = Math.min(1, cp.age / 0.9);
          const alpha = (1 - p) * (isDark ? 0.80 : 0.56);
          const r = 10 + p * (isCompact ? 36 : 56);
          ctx.strokeStyle = isDark
            ? `rgba(233, 213, 255, ${alpha})`
            : `rgba(79, 70, 229, ${alpha})`;
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Continuous vertical luminous stem descending straight toward the anchored milestone dot
        const tickLen = (isCompact ? 24 : 58) * reveal;
        const tickGrad = ctx.createLinearGradient(x, y + 6, x, y + 6 + tickLen);
        tickGrad.addColorStop(
          0,
          isDark
            ? `rgba(233, 213, 255, ${(isActive || isHovered ? 0.85 : 0.45) * reveal})`
            : `rgba(79, 70, 229, ${(isActive || isHovered ? 0.68 : 0.34) * reveal})`
        );
        tickGrad.addColorStop(
          0.65,
          isDark
            ? `rgba(196, 181, 253, ${(isActive || isHovered ? 0.42 : 0.16) * reveal})`
            : `rgba(99, 102, 241, ${(isActive || isHovered ? 0.32 : 0.12) * reveal})`
        );
        tickGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
        ctx.strokeStyle = tickGrad;
        ctx.lineWidth = isActive || isHovered ? 1.5 : 1.1;
        ctx.beginPath();
        ctx.moveTo(x, y + 6);
        ctx.lineTo(x, y + 6 + tickLen);
        ctx.stroke();

        // Active breathing halo ring around the knot
        if ((isActive || isHovered) && reveal > 0.25) {
          const breathe = reducedMotion ? 0 : Math.sin(st.timeSec * 2.6);
          const haloR = (isCompact ? 10 : 13) + breathe * 2.2;
          ctx.strokeStyle = isDark
            ? `rgba(233, 213, 255, ${(0.76 + breathe * 0.16) * reveal})`
            : `rgba(79, 70, 229, ${(0.58 + breathe * 0.14) * reveal})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(x, y, haloR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Core glowing star dot
        ctx.fillStyle = isDark
          ? isActive || isHovered
            ? `rgba(255, 255, 255, ${reveal})`
            : `rgba(216, 180, 254, ${0.88 * reveal})`
          : isActive || isHovered
            ? `rgba(67, 56, 202, ${reveal})`
            : `rgba(79, 70, 229, ${0.78 * reveal})`;
        ctx.beginPath();
        ctx.arc(x, y, (isActive || isHovered ? 4.8 : 3.4) * Math.min(1, reveal * 1.4), 0, Math.PI * 2);
        ctx.fill();

        // Year label rising cleanly out of the crossing with silky sub-pixel ctx.scale()
        const easedPop = 1 - Math.pow(1 - reveal, 3);
        const popScale = 0.84 + 0.16 * easedPop;
        const animatedY = labelY + (1 - easedPop) * 16;

        // Soft backing veil so year label stays effortless to read with no boxy smudge
        const backingR = baseFontSize * 1.15;
        const backing = ctx.createRadialGradient(x, animatedY, backingR * 0.18, x, animatedY, backingR);
        backing.addColorStop(0, `rgba(${bgRgb}, ${0.78 * easedPop})`);
        backing.addColorStop(1, `rgba(${bgRgb}, 0)`);
        ctx.fillStyle = backing;
        ctx.beginPath();
        ctx.arc(x, animatedY, backingR, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(x, animatedY);
        ctx.scale(popScale, popScale);
        ctx.font = `${isActive || isHovered ? 600 : 500} ${baseFontSize}px ${bodyFont}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isDark
          ? `rgba(255, 255, 255, ${easedPop * (isActive || isHovered ? 0.98 : 0.86)})`
          : isActive || isHovered
            ? `rgba(15, 23, 42, ${easedPop})`
            : `rgba(51, 65, 85, ${easedPop * 0.92})`;
        ctx.fillText(item.year, 0, 0);
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      if (!st.visible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const targetProgress = reducedMotion ? 1 : progressRef.current;
      // Snap cleanly on replay reset and reset crossing burst triggers
      if (targetProgress < st.renderedProgress - 0.25) {
        st.renderedProgress = targetProgress;
        st.crossedMask = anchors.map(() => false);
        st.sparks = [];
      } else {
        const ease = 1 - Math.exp(-12 * dt);
        st.renderedProgress += (targetProgress - st.renderedProgress) * ease;
      }

      // Emit soft bokeh burst the exact moment ribbons cross each ascending year knot!
      const currentHeadX = getDrawHeadX(reducedMotion ? 1 : st.renderedProgress);
      if (!reducedMotion && width > 0) {
        for (let i = 0; i < anchors.length; i++) {
          if (!st.crossedMask[i] && currentHeadX >= anchors[i].nx) {
            st.crossedMask[i] = true;
            const knotY = getBaselineYRatio(anchors[i].nx) * height;
            spawnBurst(anchors[i].nx * width, knotY, 14);
          }
        }
      }

      if (st.sparks.length > 0) {
        for (const sp of st.sparks) {
          sp.life += dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vx *= Math.exp(-3.4 * dt);
          sp.vy *= Math.exp(-3.4 * dt);
        }
        st.sparks = st.sparks.filter((sp) => sp.life < sp.maxLife);
      }

      if (st.clickPulses.length > 0) {
        for (const cp of st.clickPulses) cp.age += dt;
        st.clickPulses = st.clickPulses.filter((cp) => cp.age < 0.9);
      }

      // Smoothly interpolate pointer parallax so hover never snaps
      const ptrEase = 1 - Math.exp(-7.5 * dt);
      st.pointerTilt += (st.targetTilt - st.pointerTilt) * ptrEase;
      st.pointerPhase += (st.targetPhase - st.pointerPhase) * ptrEase;

      if (!reducedMotion) {
        st.timeSec += dt;
      }

      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId || !st.visible) return;
      lastNow = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        st.visible = Boolean(entries[0]?.isIntersecting);
        if (st.visible) {
          startLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.1 }
    );
    intersectionObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      st.isDark = document.documentElement.classList.contains('dark');
      st.bgRgb = readBackgroundRgb(st.isDark);
      drawFrame();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    startLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
    };
  }, [progressRef, reducedMotion]);

  const hitTest = (clientX: number, clientY: number): number => {
    const canvas = canvasRef.current;
    if (!canvas) return -1;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    for (const t of stateRef.current.hitTargets) {
      const dx = x - t.x;
      const dy = y - t.y;
      if (dx * dx + dy * dy <= t.r * t.r) {
        return t.index;
      }
    }
    return -1;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === 'touch') return;
    const st = stateRef.current;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.height > 0) {
      st.targetTilt = ((event.clientY - rect.top) / rect.height - 0.5) * 0.9;
    }
    if (rect.width > 0) {
      st.targetPhase = ((event.clientX - rect.left) / rect.width - 0.5) * 1.1;
    }
    const idx = hitTest(event.clientX, event.clientY);
    st.hoverIdx = idx;
    event.currentTarget.style.cursor = idx >= 0 ? 'pointer' : 'default';
  };

  const handlePointerLeave = () => {
    stateRef.current.targetTilt = 0;
    stateRef.current.targetPhase = 0;
    stateRef.current.hoverIdx = -1;
  };

  const handleClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const idx = hitTest(event.clientX, event.clientY);
    if (idx >= 0) {
      onSelectYearRef.current(idx);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      data-testid="wave-timeline-canvas"
      role="img"
      aria-label="Animated 5-strand wave timeline crossing symmetrically through 2024, 2025, and 2026"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      className={`block w-full h-full touch-pan-y select-none transform-gpu ${className}`}
    />
  );
};

export default WaveTimelineCanvas;
