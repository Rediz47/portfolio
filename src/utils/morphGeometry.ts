export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Edge {
  a: number;
  b: number;
  kind: 'ring' | 'rib';
}

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number; // rotated depth in world units (+ near, - far)
  scale: number;
}

export const MORPH_RINGS = 7;
export const MORPH_SEGMENTS = 16; // multiple of 4 so 2024 square corners align crisply

export const VERTEX_COUNT = MORPH_RINGS * MORPH_SEGMENTS;

/**
 * Single shared edge topology used across all 3 years (2024, 2025, 2026) so every
 * line smoothly interpolates in 3D space with zero popping or disconnected seams.
 */
export const buildSharedEdges = (
  rings: number = MORPH_RINGS,
  segments: number = MORPH_SEGMENTS
): Edge[] => {
  const edges: Edge[] = [];
  for (let r = 0; r < rings; r++) {
    const rowStart = r * segments;
    for (let s = 0; s < segments; s++) {
      const idx = rowStart + s;
      // Closed horizontal loop per ring
      edges.push({
        a: idx,
        b: rowStart + ((s + 1) % segments),
        kind: 'ring',
      });
      // Vertical rib to next ring (open ends prevent cut-through lines)
      if (r < rings - 1) {
        edges.push({
          a: idx,
          b: (r + 1) * segments + s,
          kind: 'rib',
        });
      }
    }
  }
  return edges;
};

/**
 * 2024 — Foundations: clean stacked architectural square frame (layered HTML/CSS boxes).
 */
const buildSquareStackShape = (
  rings: number = MORPH_RINGS,
  segments: number = MORPH_SEGMENTS
): Vec3[] => {
  const pts: Vec3[] = [];
  for (let r = 0; r < rings; r++) {
    const v = rings === 1 ? 0 : r / (rings - 1);
    const y = (v - 0.5) * 1.48;
    // Slight step-in on top/bottom rings for clean architectural proportion
    const frameScale = 0.86;
    for (let s = 0; s < segments; s++) {
      // Shift by pi/4 so corners fall cleanly on segments
      const theta = (s / segments) * Math.PI * 2 + Math.PI / 4;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const maxAbs = Math.max(Math.abs(cosT), Math.abs(sinT)) || 1;
      pts.push({
        x: (cosT / maxAbs) * frameScale,
        y,
        z: (sinT / maxAbs) * frameScale,
      });
    }
  }
  return pts;
};

/**
 * 2025 — React & 3D: clean rotating faceted wireframe globe/sphere.
 */
const buildSphereShape = (
  rings: number = MORPH_RINGS,
  segments: number = MORPH_SEGMENTS
): Vec3[] => {
  const pts: Vec3[] = [];
  const maxLat = Math.PI * 0.41;
  const radius = 1.06;
  for (let r = 0; r < rings; r++) {
    const v = rings === 1 ? 0.5 : r / (rings - 1);
    const lat = (v - 0.5) * 2 * maxLat;
    const ringRadius = Math.cos(lat) * radius;
    const y = Math.sin(lat) * radius;
    for (let s = 0; s < segments; s++) {
      const theta = (s / segments) * Math.PI * 2 + Math.PI / 4;
      pts.push({
        x: Math.cos(theta) * ringRadius,
        y,
        z: Math.sin(theta) * ringRadius,
      });
    }
  }
  return pts;
};

/**
 * 2026 — Shipping live: sleek symmetrical twisted hyperboloid orbital shell.
 */
const buildOrbitalLatticeShape = (
  rings: number = MORPH_RINGS,
  segments: number = MORPH_SEGMENTS
): Vec3[] => {
  const pts: Vec3[] = [];
  for (let r = 0; r < rings; r++) {
    const v = rings === 1 ? 0.5 : r / (rings - 1);
    const t = (v - 0.5) * 2; // [-1, 1]
    const y = t * 0.92;
    // Clean concave hyperboloid waist flaring smoothly at top and bottom
    const waist = 0.48 + 0.62 * (t * t);
    // Gentle helical twist across rings creates crisp 3D diagonal ribs
    const twist = t * Math.PI * 0.42;
    for (let s = 0; s < segments; s++) {
      const theta = (s / segments) * Math.PI * 2 + Math.PI / 4 + twist;
      // Subtle 4-fold architectural fluting keeps silhouette clean and symmetrical
      const flute = 1 + 0.08 * Math.cos(theta * 4);
      const rad = waist * flute;
      pts.push({
        x: Math.cos(theta) * rad,
        y,
        z: Math.sin(theta) * rad,
      });
    }
  }
  return pts;
};

export const MORPH_SHAPES: readonly Vec3[][] = [
  buildSquareStackShape(),
  buildSphereShape(),
  buildOrbitalLatticeShape(),
];

export const SHARED_EDGES: readonly Edge[] = buildSharedEdges();

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

const smoothstep = (t: number): number => t * t * (3 - 2 * t);

/**
 * Smoothly interpolates between the 3 shared-topology shapes for progress t ∈ [0, 1].
 * 0.0 -> 2024 square stack, 0.5 -> 2025 sphere, 1.0 -> 2026 harmonic orbital lattice.
 */
export const sampleMorphVertices = (progress: number, target?: Vec3[]): Vec3[] => {
  const t = clamp01(progress);
  const seg = t <= 0.5 ? 0 : 1;
  const localT = seg === 0 ? smoothstep(t * 2) : smoothstep((t - 0.5) * 2);

  const from = MORPH_SHAPES[seg];
  const to = MORPH_SHAPES[seg + 1];
  const out = target ?? new Array<Vec3>(from.length);

  for (let i = 0; i < from.length; i++) {
    const a = from[i];
    const b = to[i];
    const x = a.x + (b.x - a.x) * localT;
    const y = a.y + (b.y - a.y) * localT;
    const z = a.z + (b.z - a.z) * localT;
    if (out[i]) {
      out[i].x = x;
      out[i].y = y;
      out[i].z = z;
    } else {
      out[i] = { x, y, z };
    }
  }
  return out;
};

/**
 * Rotates a 3D point around Y then X and applies perspective projection.
 */
export const projectPoint = (
  p: Vec3,
  rotX: number,
  rotY: number,
  cx: number,
  cy: number,
  radiusPx: number,
  fov: number = 3.4
): ProjectedPoint => {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  const scale = fov / Math.max(0.8, fov - z2);
  return {
    x: cx + x1 * scale * radiusPx,
    y: cy + y2 * scale * radiusPx,
    z: z2,
    scale,
  };
};

export const getActiveYearIndex = (progress: number, count: number = 3): number => {
  if (count <= 1) return 0;
  const t = clamp01(progress);
  return Math.min(count - 1, Math.round(t * (count - 1)));
};

export interface OrbitYearAnchor {
  index: number;
  baseAngle: number; // radians around Y axis
  elevation: number; // Y offset in world units
  radius: number;
  position: Vec3;
}

/**
 * Places timeline years (e.g. 2024, 2025, 2026) evenly around a rising 3D orbital
 * helix surrounding the morphing wireframe core.
 */
export const buildOrbitYearAnchors = (
  count: number = 3,
  radius: number = 1.56,
  spreadY: number = 0.42
): OrbitYearAnchor[] => {
  const anchors: OrbitYearAnchor[] = [];
  for (let i = 0; i < count; i++) {
    // Space evenly around Y axis (2024 front at angle 0, 2025 at +120deg, 2026 at +240deg)
    const baseAngle = (i / count) * Math.PI * 2;
    const elevation = count <= 1 ? 0 : ((i / (count - 1)) - 0.5) * -spreadY * 2;
    anchors.push({
      index: i,
      baseAngle,
      elevation,
      radius,
      position: {
        x: Math.sin(baseAngle) * radius,
        y: elevation,
        z: Math.cos(baseAngle) * radius,
      },
    });
  }
  return anchors;
};

/**
 * Computes the Y rotation needed to swing the interpolated scroll year cleanly
 * to the front (+Z) facing the viewer.
 */
export const getTargetOrbitRotationY = (progress: number, count: number = 3): number => {
  if (count <= 1) return 0;
  const t = clamp01(progress);
  const maxSpan = ((count - 1) / count) * Math.PI * 2;
  return -t * maxSpan;
};

/**
 * Generates smooth 3D points along a tilted elliptical orbital ring around the core.
 */
export const buildOrbitRingPoints = (
  segments: number = 72,
  radius: number = 1.56,
  tiltX: number = 0.14,
  tiltZ: number = -0.18
): Vec3[] => {
  const pts: Vec3[] = [];
  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const cosZ = Math.cos(tiltZ);
  const sinZ = Math.sin(tiltZ);
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const x0 = Math.sin(theta) * radius;
    const y0 = 0;
    const z0 = Math.cos(theta) * radius;
    // Rotate around Z then X
    const x1 = x0 * cosZ - y0 * sinZ;
    const y1 = x0 * sinZ + y0 * cosZ;
    const y2 = y1 * cosX - z0 * sinX;
    const z2 = y1 * sinX + z0 * cosX;
    pts.push({ x: x1, y: y2, z: z2 });
  }
  return pts;
};

