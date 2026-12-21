import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

interface SnowOverlayProps {
  enabled: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  depth: number; // 0 = far, 1 = near
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  driftPhase: number;
  opacity: number;
  rotation: number;
  spinSpeed: number;
  isCrystal: boolean;
}

const SPRITE_SIZE = 48;

const buildPuffSprite = (isDark: boolean): HTMLCanvasElement => {
  const sprite = document.createElement('canvas');
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;
  const sctx = sprite.getContext('2d');
  if (!sctx) return sprite;

  const half = SPRITE_SIZE / 2;
  const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
  if (isDark) {
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.5, 'rgba(226, 238, 255, 0.55)');
    grad.addColorStop(1, 'rgba(226, 238, 255, 0)');
  } else {
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.5, 'rgba(232, 238, 248, 0.6)');
    grad.addColorStop(1, 'rgba(130, 145, 175, 0)');
  }
  sctx.fillStyle = grad;
  sctx.beginPath();
  sctx.arc(half, half, half, 0, Math.PI * 2);
  sctx.fill();
  return sprite;
};

const drawCrystalFlake = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  alpha: number,
  strokeColor: string
) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(0.7, radius * 0.16);
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    const b1 = radius * 0.56;
    const bLen = radius * 0.28;
    ctx.moveTo(0, -b1);
    ctx.lineTo(-bLen * 0.65, -(b1 + bLen * 0.55));
    ctx.moveTo(0, -b1);
    ctx.lineTo(bLen * 0.65, -(b1 + bLen * 0.55));
    ctx.stroke();
  }

  ctx.restore();
};

const createFlake = (width: number, height: number, scatterY: boolean): Snowflake => {
  const depth = Math.random();
  const isForeground = depth > 0.78;
  const isMid = depth > 0.35 && !isForeground;
  const radius = isForeground
    ? 3.4 + Math.random() * 2.6
    : isMid
      ? 1.9 + Math.random() * 1.5
      : 0.9 + Math.random() * 1.1;

  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : -radius * 3,
    radius,
    depth,
    speedY: isForeground
      ? 0.95 + Math.random() * 0.75
      : isMid
        ? 0.5 + Math.random() * 0.45
        : 0.25 + Math.random() * 0.28,
    driftAmp: isForeground ? 0.55 + Math.random() * 0.65 : 0.2 + Math.random() * 0.4,
    driftFreq: 0.00055 + Math.random() * 0.00085,
    driftPhase: Math.random() * Math.PI * 2,
    opacity: isForeground
      ? 0.48 + Math.random() * 0.34
      : isMid
        ? 0.34 + Math.random() * 0.3
        : 0.18 + Math.random() * 0.22,
    rotation: Math.random() * Math.PI * 2,
    spinSpeed: (Math.random() - 0.5) * 0.012,
    isCrystal: isForeground && Math.random() < 0.32,
  };
};

const SnowOverlay: React.FC<SnowOverlayProps> = ({ enabled }) => {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const enabledRef = useRef(enabled);
  const themeRef = useRef(theme);
  const rafRef = useRef<number | null>(null);
  const opacityRef = useRef(0);
  const flakesRef = useRef<Snowflake[]>([]);
  const lastTimeRef = useRef<number>(0);

  themeRef.current = theme;
  enabledRef.current = enabled;

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    if (!enabled && opacityRef.current <= 0.01) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const darkSprite = buildPuffSprite(true);
    const lightSprite = buildPuffSprite(false);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const targetFlakeCount = () => {
      const maxForViewport = width < 768 ? 55 : 95;
      return Math.max(32, Math.min(maxForViewport, Math.round((width * height) / 18000)));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const desired = targetFlakeCount();
      if (flakesRef.current.length === 0) {
        flakesRef.current = Array.from({ length: desired }, () => createFlake(width, height, true));
      } else if (flakesRef.current.length < desired) {
        const extra = desired - flakesRef.current.length;
        for (let i = 0; i < extra; i++) {
          flakesRef.current.push(createFlake(width, height, true));
        }
      } else if (flakesRef.current.length > desired) {
        flakesRef.current.length = desired;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (document.hidden) {
        lastTimeRef.current = now;
        rafRef.current = window.requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min((now - lastTimeRef.current) / 16.6667, 2.5);
      lastTimeRef.current = now;

      const targetOpacity = enabledRef.current ? 1 : 0;
      const lerpRate = enabledRef.current ? 0.045 : 0.032;
      opacityRef.current += (targetOpacity - opacityRef.current) * Math.min(1, lerpRate * dt);

      ctx.clearRect(0, 0, width, height);

      if (!enabledRef.current && opacityRef.current < 0.01) {
        opacityRef.current = 0;
        rafRef.current = null;
        return;
      }

      const isDark = themeRef.current === 'dark';
      const puffSprite = isDark ? darkSprite : lightSprite;
      const crystalStroke = isDark ? 'rgba(235, 244, 255, 1)' : 'rgba(255, 255, 255, 0.95)';
      const windGust =
        Math.sin(now * 0.00022) * 0.42 + Math.sin(now * 0.00061 + 1.4) * 0.18;
      const globalAlpha = opacityRef.current;

      const flakes = flakesRef.current;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const sway = Math.sin(now * f.driftFreq + f.driftPhase) * f.driftAmp;
        f.x += (windGust * (0.45 + f.depth * 0.85) + sway) * dt;
        f.y += f.speedY * dt;
        f.rotation += f.spinSpeed * dt;

        if (f.x > width + f.radius * 4) f.x = -f.radius * 3;
        if (f.x < -f.radius * 4) f.x = width + f.radius * 3;
        if (f.y > height + f.radius * 4) {
          const reset = createFlake(width, height, false);
          f.x = reset.x;
          f.y = reset.y;
          f.radius = reset.radius;
          f.depth = reset.depth;
          f.speedY = reset.speedY;
          f.opacity = reset.opacity;
          f.isCrystal = reset.isCrystal;
        }

        const flakeAlpha = f.opacity * globalAlpha;
        if (f.isCrystal) {
          drawCrystalFlake(
            ctx,
            f.x,
            f.y,
            f.radius * 1.45,
            f.rotation,
            flakeAlpha * (isDark ? 0.85 : 0.72),
            crystalStroke
          );
        } else {
          const drawSize = f.radius * 2.7;
          ctx.globalAlpha = flakeAlpha;
          ctx.drawImage(puffSprite, f.x - drawSize * 0.5, f.y - drawSize * 0.5, drawSize, drawSize);
        }
      }

      ctx.globalAlpha = 1;
      rafRef.current = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        lastTimeRef.current = performance.now();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [enabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[45]"
    />
  );
};

export default SnowOverlay;
