import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WAVE_STRANDS,
  easeAutoDrawProgress,
  getActiveIndexFromHeadX,
  getBaselineYRatio,
  getBraidEnvelope,
  getDrawHeadX,
  getFocusPinchX,
  getMilestoneReveal,
  getPinchEnvelope,
  getProgressForYearAnchor,
  getStaggeredReveal,
  getWaveYearAnchors,
  getYearNodeOffsetY,
  sampleProgressiveStrand,
  sampleWaveStrand,
  sliceStrandWindow,
} from './waveTimeline.ts';

test('wave uses 5 clean ribbons configured for symmetrical far-then-cross motion', () => {
  assert.equal(WAVE_STRANDS.length, 5);
});

test('wave year anchors span symmetrically from left to right', () => {
  const anchors = getWaveYearAnchors(3);
  assert.equal(anchors.length, 3);
  assert.equal(anchors[1].nx, 0.5);
  assert.ok(anchors[0].nx < 0.25);
  assert.ok(anchors[2].nx > 0.75);
  assert.ok(Math.abs(anchors[0].nx + anchors[2].nx - 1) < 1e-9);
});

test('focus pinch tracks scroll progress across the three year anchors', () => {
  const anchors = getWaveYearAnchors(3);
  assert.ok(Math.abs(getFocusPinchX(0) - anchors[0].nx) < 1e-9);
  assert.ok(Math.abs(getFocusPinchX(0.5) - anchors[1].nx) < 1e-9);
  assert.ok(Math.abs(getFocusPinchX(1) - anchors[2].nx) < 1e-9);
});

test('pinch envelope converges tightly at the focus point and flares outward', () => {
  const atFocus = getPinchEnvelope(0.5, 0.5);
  const near = getPinchEnvelope(0.62, 0.5);
  const far = getPinchEnvelope(0.95, 0.5);
  assert.ok(atFocus < 0.1, `expected tight convergence at focus, got ${atFocus}`);
  assert.ok(near > atFocus);
  assert.ok(far > near);
});

test('sampleWaveStrand returns finite points covering [0, 1] width', () => {
  const pts = sampleWaveStrand(WAVE_STRANDS[0], 1.2, 0.5, 110, 0.1, 64);
  assert.equal(pts.length, 64);
  assert.equal(pts[0].x, 0);
  assert.equal(pts[pts.length - 1].x, 1);
  for (const p of pts) {
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z));
    assert.ok(p.z >= -1 && p.z <= 1);
  }
});

test('year node at the focus point stabilizes right near vertical center', () => {
  const yAtFocus = getYearNodeOffsetY(0.5, 0.5, 2.4, 120);
  assert.equal(yAtFocus, 0);
});

test('draw head progresses monotonically from left edge past right edge', () => {
  assert.equal(getDrawHeadX(0), 0);
  assert.ok(getDrawHeadX(0.5) > 0.48 && getDrawHeadX(0.5) < 0.58);
  assert.ok(getDrawHeadX(1) > 1.0);
});

test('braid envelope opens far apart between years and pinches tightly at every year crossing', () => {
  const anchors = getWaveYearAnchors(3);
  const midSpan = (anchors[0].nx + anchors[1].nx) * 0.5;
  const atKnot24 = getBraidEnvelope(anchors[0].nx, 0.95, 3);
  const atKnot25 = getBraidEnvelope(anchors[1].nx, 0.95, 3);
  const betweenKnots = getBraidEnvelope(midSpan, 0.95, 3);
  assert.ok(atKnot24 < 0.1, `expected tight crossing at 2024, got ${atKnot24}`);
  assert.ok(atKnot25 < 0.1, `expected tight crossing at 2025, got ${atKnot25}`);
  assert.ok(betweenKnots > 0.9, `expected wide open arc between years, got ${betweenKnots}`);
});

test('milestone text stays strictly hidden before the wave reaches each year and staggers cleanly after', () => {
  const anchors = getWaveYearAnchors(3);
  assert.equal(getMilestoneReveal(0, anchors[0].nx), 0);
  assert.equal(getMilestoneReveal(anchors[0].nx - 0.02, anchors[0].nx), 0);
  assert.equal(getMilestoneReveal(0.05, anchors[1].nx), 0);
  const headingAtPass = getStaggeredReveal(anchors[1].nx + 0.04, anchors[1].nx, 0.02, 0.08);
  const detailAtPass = getStaggeredReveal(anchors[1].nx + 0.04, anchors[1].nx, 0.055, 0.08);
  assert.ok(headingAtPass > detailAtPass);
  assert.equal(getMilestoneReveal(anchors[1].nx + 0.15, anchors[1].nx), 1);
  assert.equal(getActiveIndexFromHeadX(0.18, 3), 0);
  assert.equal(getActiveIndexFromHeadX(0.52, 3), 1);
  assert.equal(getActiveIndexFromHeadX(0.88, 3), 2);
});

test('progressive strand crosses zero at every year and goes wide between years', () => {
  assert.equal(sampleProgressiveStrand(WAVE_STRANDS[0], 0, 0, 120).length, 0);
  const pts = sampleProgressiveStrand(WAVE_STRANDS[0], 0.5, 1.05, 120, 0, 200, 3);
  assert.ok(pts.length > 100);
  assert.equal(pts[0].x, 0);
  const sampleAt = (nx: number) =>
    pts.reduce((best, p) => (Math.abs(p.x - nx) < Math.abs(best.x - nx) ? p : best), pts[0]);
  const wide1 = sampleAt(0.3325).y;
  const cross25 = sampleAt(0.5).y;
  const wide2 = sampleAt(0.6675).y;
  assert.ok(Math.abs(cross25) < 10, `expected near-zero crossing at 2025, got ${cross25}`);
  assert.ok(Math.abs(wide1) > 65 && Math.abs(wide2) > 65, 'expected wide sweeping arcs between years');
  assert.ok(wide1 * wide2 < 0, 'expected strand to visibly swap top/bottom across 2025');
  const lagged = sampleProgressiveStrand(WAVE_STRANDS[4], 0.5, 0.55, 120, 0, 80, 3);
  assert.ok(lagged[lagged.length - 1].x < 0.55);
});

test('clicking a year anchor resolves to a scroll progress where that year is revealed', () => {
  const anchors = getWaveYearAnchors(3);
  for (let i = 0; i < anchors.length; i++) {
    const p = getProgressForYearAnchor(i, 3);
    assert.ok(p >= 0 && p <= 1);
    const head = getDrawHeadX(p);
    assert.ok(getMilestoneReveal(head, anchors[i].nx) > 0.9);
  }
});

test('easeAutoDrawProgress runs monotonically from 0 to 1 for auto-play reveal', () => {
  assert.equal(easeAutoDrawProgress(0, 4), 0);
  assert.equal(easeAutoDrawProgress(4, 4), 1);
  assert.equal(easeAutoDrawProgress(10, 4), 1);
  let prev = 0;
  for (let t = 0.05; t <= 4; t += 0.05) {
    const val = easeAutoDrawProgress(t, 4);
    assert.ok(val >= prev && val <= 1, `expected monotonic ease at t=${t}, got ${val} < ${prev}`);
    prev = val;
  }
});

test('traveling silk motion animates the arcs over time while keeping year crossings locked', () => {
  const t1 = sampleProgressiveStrand(WAVE_STRANDS[0], 0.4, 1.1, 120, 0, 200, 3);
  const t2 = sampleProgressiveStrand(WAVE_STRANDS[0], 1.6, 1.1, 120, 0, 200, 3);
  const closest = (pts: typeof t1, nx: number) =>
    pts.reduce((best, p) => (Math.abs(p.x - nx) < Math.abs(best.x - nx) ? p : best), pts[0]);
  assert.ok(Math.abs(closest(t1, 0.5).y) < 10);
  assert.ok(Math.abs(closest(t2, 0.5).y) < 10);
  assert.ok(Math.abs(closest(t1, 0.3325).y - closest(t2, 0.3325).y) > 4);
});

test('sliceStrandWindow extracts smooth curve segments for comet tails and light pulses', () => {
  const pts = sampleProgressiveStrand(WAVE_STRANDS[0], 0.5, 1.1, 120, 0, 120, 3);
  const seg = sliceStrandWindow(pts, 0.3, 0.52);
  assert.ok(seg.length >= 2);
  assert.ok(Math.abs(seg[0].x - 0.3) < 1e-6);
  assert.ok(Math.abs(seg[seg.length - 1].x - 0.52) < 1e-6);
  assert.ok(seg.every((p) => p.x >= 0.3 - 1e-6 && p.x <= 0.52 + 1e-6));
  assert.equal(sliceStrandWindow(pts, 0.6, 0.4).length, 0);
});

test('ascending stair baseline climbs smoothly from low left (2024) to mid (2025) to high right (2026)', () => {
  const anchors = getWaveYearAnchors(3);
  const yLeft = getBaselineYRatio(0);
  const y24 = getBaselineYRatio(anchors[0].nx);
  const y25 = getBaselineYRatio(anchors[1].nx);
  const y26 = getBaselineYRatio(anchors[2].nx);
  const yRight = getBaselineYRatio(1);
  // Smaller Y ratio means higher on screen
  assert.ok(yLeft > y24 && y24 > y25 && y25 > y26 && y26 > yRight);
  assert.ok(y24 - y25 > 0.12 && y25 - y26 > 0.12);
  assert.ok(yLeft < 0.8 && yRight > 0.2);
});
