import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { getEffectiveShaderPixelRatio } from '../utils/mediaPerformance';

const MAX_COLORS = 8;

const frag = `
#define MAX_COLORS ${MAX_COLORS}
uniform vec2 uCanvas;
uniform float uTime;
uniform float uSpeed;
uniform vec2 uRot;
uniform int uColorCount;
uniform vec3 uColors[MAX_COLORS];
uniform int uTransparent;
uniform float uScale;
uniform float uFrequency;
uniform float uWarpStrength;
uniform vec2 uPointer;
uniform float uMouseInfluence;
uniform float uParallax;
uniform float uNoise;
uniform int uIterations;
uniform float uIntensity;
uniform float uBandWidth;
varying vec2 vUv;

void main() {
  float t = uTime * uSpeed;
  vec2 p = vUv * 2.0 - 1.0;
  p += uPointer * uParallax * 0.1;
  vec2 rp = vec2(p.x * uRot.x - p.y * uRot.y, p.x * uRot.y + p.y * uRot.x);
  vec2 q = vec2(rp.x * (uCanvas.x / uCanvas.y), rp.y);
  q /= max(uScale, 0.0001);
  q /= 0.5 + 0.2 * dot(q, q);
  q += 0.2 * cos(t) - 7.56;
  vec2 shift = vec2(0.2 * cos(t) - 7.56);
  vec2 toward = (uPointer - rp);
  q += toward * uMouseInfluence * 0.2;

  for (int j = 0; j < 5; j++) {
    if (j >= uIterations - 1) break;
    vec2 rr = sin(1.5 * (q.yx * uFrequency) + 2.0 * cos(q * uFrequency));
    q += (rr - q) * 0.15;
    shift *= 0.85;
  }

  vec3 col = vec3(0.0);
  float a = 1.0;

  if (uColorCount > 0) {
    vec2 s = q;
    vec3 sumCol = vec3(0.0);
    float cover = 0.0;
    for (int i = 0; i < MAX_COLORS; ++i) {
      if (i >= uColorCount) break;
      s -= 0.01;
      vec2 r = sin(1.5 * (s.yx * uFrequency) + 2.0 * cos(s * uFrequency));
      float m0 = length(r + sin(5.0 * r.y * uFrequency - 3.0 * t + float(i)) / 4.0);
      float kBelow = clamp(uWarpStrength, 0.0, 1.0);
      float kMix = pow(kBelow, 0.3);
      float gain = 1.0 + max(uWarpStrength - 1.0, 0.0);
      vec2 disp = (r - s) * kBelow;
      vec2 warped = s + disp * gain;
      float spare = 1.0 - kBelow * gain;
      if (spare != 0.0) warped -= shift * spare;
      float m1 = length(warped + sin(5.0 * warped.y * uFrequency - 3.0 * t + float(i)) / 4.0);
      float m = mix(m0, m1, kMix);
      float w = 1.0 - exp(-uBandWidth / exp(uBandWidth * m));
      sumCol += uColors[i] * w;
      cover = max(cover, w);
    }
    col = clamp(sumCol, 0.0, 1.0);
    a = uTransparent > 0 ? cover : 1.0;
  } else {
    vec2 s = q;
    for (int k = 0; k < 3; ++k) {
      s -= 0.01;
      vec2 r = sin(1.5 * (s.yx * uFrequency) + 2.0 * cos(s * uFrequency));
      float m0 = length(r + sin(5.0 * r.y * uFrequency - 3.0 * t + float(k)) / 4.0);
      float kBelow = clamp(uWarpStrength, 0.0, 1.0);
      float kMix = pow(kBelow, 0.3);
      float gain = 1.0 + max(uWarpStrength - 1.0, 0.0);
      vec2 disp = (r - s) * kBelow;
      vec2 warped = s + disp * gain;
      float spare = 1.0 - kBelow * gain;
      if (spare != 0.0) warped -= shift * spare;
      float m1 = length(warped + sin(5.0 * warped.y * uFrequency - 3.0 * t + float(k)) / 4.0);
      float m = mix(m0, m1, kMix);
      col[k] = 1.0 - exp(-uBandWidth / exp(uBandWidth * m));
    }
    a = uTransparent > 0 ? max(max(col.r, col.g), col.b) : 1.0;
  }

  col *= uIntensity;

  if (uNoise > 0.0001) {
    float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453123);
    col += (n - 0.5) * uNoise;
    col = clamp(col, 0.0, 1.0);
  }

  vec3 rgb = (uTransparent > 0) ? col * a : col;
  gl_FragColor = vec4(rgb, a);
}
`;

const vert = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

const detectSoftwareWebGL = (): boolean => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
};

const detectCompactMobile = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth < 768 || Boolean(window.matchMedia?.('(pointer: coarse)').matches)
  );
};

const hexToVec3 = (hex: string, target: THREE.Vector3): THREE.Vector3 => {
  const h = hex.replace('#', '').trim();
  const v =
    h.length === 3
      ? [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)]
      : [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  return target.set(
    (Number.isFinite(v[0]) ? v[0] : 0) / 255,
    (Number.isFinite(v[1]) ? v[1] : 0) / 255,
    (Number.isFinite(v[2]) ? v[2] : 0) / 255
  );
};

export interface ColorBendsProps {
  className?: string;
  style?: React.CSSProperties;
  rotation?: number;
  speed?: number;
  colors?: string[];
  transparent?: boolean;
  autoRotate?: number;
  scale?: number;
  frequency?: number;
  warpStrength?: number;
  noise?: number;
  iterations?: number;
  intensity?: number;
  bandWidth?: number;
}

const DEFAULT_COLORS: string[] = [];

const ColorBends: React.FC<ColorBendsProps> = ({
  className = '',
  style,
  rotation = 90,
  speed = 0.2,
  colors = DEFAULT_COLORS,
  transparent = true,
  autoRotate = 0,
  scale = 1,
  frequency = 1,
  warpStrength = 1,
  noise = 0.15,
  iterations = 1,
  intensity = 1.5,
  bandWidth = 6,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const rotationRef = useRef<number>(rotation);
  const autoRotateRef = useRef<number>(autoRotate);
  const colorsKey = colors.join('|');

  const settingsRef = useRef({
    speed,
    scale,
    frequency,
    warpStrength,
    noise,
    iterations,
    intensity,
    bandWidth,
    transparent,
  });
  settingsRef.current = {
    speed,
    scale,
    frequency,
    warpStrength,
    noise,
    iterations,
    intensity,
    bandWidth,
    transparent,
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let isMobile = detectCompactMobile();
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const initial = settingsRef.current;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const uColorsArray = Array.from({ length: MAX_COLORS }, () => new THREE.Vector3(0, 0, 0));

    const material = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: {
        uCanvas: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        uSpeed: { value: initial.speed },
        uRot: { value: new THREE.Vector2(1, 0) },
        uColorCount: { value: 0 },
        uColors: { value: uColorsArray },
        uTransparent: { value: initial.transparent ? 1 : 0 },
        uScale: { value: initial.scale },
        uFrequency: { value: initial.frequency },
        uWarpStrength: { value: initial.warpStrength },
        // Cursor interaction permanently disabled: keep pointer fixed at origin
        uPointer: { value: new THREE.Vector2(0, 0) },
        uMouseInfluence: { value: 0 },
        uParallax: { value: 0 },
        uNoise: { value: isMobile ? 0 : initial.noise },
        uIterations: { value: initial.iterations },
        uIntensity: { value: initial.intensity },
        uBandWidth: { value: initial.bandWidth },
      },
      premultipliedAlpha: true,
      transparent: true,
    });
    materialRef.current = material;

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      geometry.dispose();
      material.dispose();
      return;
    }

    rendererRef.current = renderer;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    let currentPixelRatio = getEffectiveShaderPixelRatio(
      window.devicePixelRatio || 1,
      isSoftwareGl,
      isMobile ? 0.75 : 1.25
    );
    renderer.setPixelRatio(currentPixelRatio);
    renderer.setClearColor(0x000000, initial.transparent ? 0 : 1);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const updateRotation = (elapsedSec: number) => {
      const deg = (rotationRef.current % 360) + autoRotateRef.current * elapsedSec;
      const rad = (deg * Math.PI) / 180;
      material.uniforms.uRot.value.set(Math.cos(rad), Math.sin(rad));
    };

    const handleResize = () => {
      const nextMobile = detectCompactMobile();
      if (nextMobile !== isMobile) {
        isMobile = nextMobile;
        material.uniforms.uNoise.value = isMobile ? 0 : settingsRef.current.noise;
      }
      const nextPixelRatio = getEffectiveShaderPixelRatio(
        window.devicePixelRatio || 1,
        isSoftwareGl,
        isMobile ? 0.75 : 1.25
      );
      if (nextPixelRatio !== currentPixelRatio) {
        currentPixelRatio = nextPixelRatio;
        renderer.setPixelRatio(currentPixelRatio);
      }
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      renderer.setSize(w, h, false);
      material.uniforms.uCanvas.value.set(w, h);
      updateRotation(elapsed);
      renderer.render(scene, camera);
    };

    let elapsed = 0;
    let visible = true;
    let resumed = false;
    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    const clock = new THREE.Clock();

    const clearScheduled = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (timerId) {
        window.clearTimeout(timerId);
        timerId = 0;
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timerId = window.setTimeout(cb, 80);
        }
      };
      timerId = window.setTimeout(poll, 5);
    };

    const loop = () => {
      rafId = 0;
      timerId = 0;
      if (disposed || !visible || document.hidden || reducedMotion) return;
      const delta = clock.getDelta();
      const dt = resumed ? 0 : Math.min(delta, 0.1);
      resumed = false;
      elapsed += dt;
      material.uniforms.uTime.value = elapsed;
      updateRotation(elapsed);
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(loop);
      } else {
        rafId = requestAnimationFrame(loop);
      }
    };

    const wake = () => {
      if (disposed || rafId || timerId || !visible || document.hidden || reducedMotion) return;
      resumed = true;
      rafId = requestAnimationFrame(loop);
    };

    const handleVisibility = () => {
      if (document.hidden) return;
      resumed = true;
      wake();
    };

    handleResize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    } else {
      window.addEventListener('resize', handleResize);
    }

    const intersectionObserver = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      wake();
    });
    intersectionObserver.observe(container);
    document.addEventListener('visibilitychange', handleVisibility);

    if (!reducedMotion) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      disposed = true;
      clearScheduled();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      if (resizeObserver) resizeObserver.disconnect();
      else window.removeEventListener('resize', handleResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
      materialRef.current = null;
    };
  }, []);

  useEffect(() => {
    const material = materialRef.current;
    const renderer = rendererRef.current;
    if (!material) return;

    rotationRef.current = rotation;
    autoRotateRef.current = autoRotate;
    material.uniforms.uSpeed.value = speed;
    material.uniforms.uScale.value = scale;
    material.uniforms.uFrequency.value = frequency;
    material.uniforms.uWarpStrength.value = warpStrength;
    material.uniforms.uMouseInfluence.value = 0;
    material.uniforms.uParallax.value = 0;
    material.uniforms.uNoise.value = detectCompactMobile() ? 0 : noise;
    material.uniforms.uIterations.value = iterations;
    material.uniforms.uIntensity.value = intensity;
    material.uniforms.uBandWidth.value = bandWidth;

    const validColors = (colors || []).filter(Boolean).slice(0, MAX_COLORS);
    const vecs = material.uniforms.uColors.value as THREE.Vector3[];
    for (let i = 0; i < MAX_COLORS; i++) {
      if (i < validColors.length) {
        hexToVec3(validColors[i], vecs[i]);
      } else {
        vecs[i].set(0, 0, 0);
      }
    }
    material.uniforms.uColorCount.value = validColors.length;

    material.uniforms.uTransparent.value = transparent ? 1 : 0;
    if (renderer) renderer.setClearColor(0x000000, transparent ? 0 : 1);
  }, [
    rotation,
    autoRotate,
    speed,
    scale,
    frequency,
    warpStrength,
    noise,
    iterations,
    intensity,
    bandWidth,
    colorsKey,
    transparent,
  ]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden pointer-events-none ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
};

export default ColorBends;
