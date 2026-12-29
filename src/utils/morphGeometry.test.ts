import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MORPH_SHAPES,
  SHARED_EDGES,
  VERTEX_COUNT,
  getActiveYearIndex,
  projectPoint,
  sampleMorphVertices,
} from './morphGeometry.ts';

test('all three morph shapes share the exact same vertex count and valid finite coordinates', () => {
  assert.equal(MORPH_SHAPES.length, 3);
  for (const shape of MORPH_SHAPES) {
    assert.equal(shape.length, VERTEX_COUNT);
    for (const v of shape) {
      assert.ok(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z));
    }
  }
});

test('shared edge list references valid vertex indices across every morph shape', () => {
  assert.ok(SHARED_EDGES.length > 0);
  for (const edge of SHARED_EDGES) {
    assert.ok(edge.a >= 0 && edge.a < VERTEX_COUNT);
    assert.ok(edge.b >= 0 && edge.b < VERTEX_COUNT);
    assert.notEqual(edge.a, edge.b);
  }
});

test('sampleMorphVertices hits exact endpoints and interpolates smoothly in between', () => {
  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-12, `${a} !~= ${b}`);
  const assertVecNear = (actual: { x: number; y: number; z: number }, expected: { x: number; y: number; z: number }) => {
    near(actual.x, expected.x);
    near(actual.y, expected.y);
    near(actual.z, expected.z);
  };

  const atStart = sampleMorphVertices(0);
  const atMid = sampleMorphVertices(0.5);
  const atEnd = sampleMorphVertices(1);
  const quarter = sampleMorphVertices(0.25);

  assertVecNear(atStart[0], MORPH_SHAPES[0][0]);
  assertVecNear(atMid[0], MORPH_SHAPES[1][0]);
  assertVecNear(atEnd[0], MORPH_SHAPES[2][0]);

  // Smoothstep(0.5) === 0.5, so quarter lies halfway between shape 0 and shape 1
  const expectedX = (MORPH_SHAPES[0][0].x + MORPH_SHAPES[1][0].x) / 2;
  assert.ok(Math.abs(quarter[0].x - expectedX) < 1e-9);
});

test('projectPoint applies perspective scaling so nearer points project larger', () => {
  const front = projectPoint({ x: 0.5, y: 0, z: 0.8 }, 0, 0, 100, 100, 80);
  const back = projectPoint({ x: 0.5, y: 0, z: -0.8 }, 0, 0, 100, 100, 80);
  assert.ok(front.scale > back.scale);
  assert.ok(front.x > back.x);
});

test('getActiveYearIndex maps scroll progress cleanly to 2024/2025/2026 indices', () => {
  assert.equal(getActiveYearIndex(-0.2), 0);
  assert.equal(getActiveYearIndex(0.1), 0);
  assert.equal(getActiveYearIndex(0.5), 1);
  assert.equal(getActiveYearIndex(0.9), 2);
  assert.equal(getActiveYearIndex(1.4), 2);
});

test('orbital year anchors swing the active year cleanly to the front (+Z) on scroll', async () => {
  const { buildOrbitYearAnchors, getTargetOrbitRotationY, buildOrbitRingPoints } = await import(
    './morphGeometry.ts'
  );
  const anchors = buildOrbitYearAnchors(3, 1.56, 0.42);
  assert.equal(anchors.length, 3);

  // At progress 0, 0.5, 1, the corresponding anchor should rotate right near x=0, z=+radius
  for (let i = 0; i < 3; i++) {
    const progress = i / 2;
    const rotY = getTargetOrbitRotationY(progress, 3);
    const projected = projectPoint(anchors[i].position, 0, rotY, 0, 0, 100, 5);
    assert.ok(Math.abs(projected.x) < 1e-6, `year index ${i} should center at x=0, got ${projected.x}`);
    assert.ok(projected.z > 1.5, `year index ${i} should sit in front at +Z, got ${projected.z}`);
  }

  const ring = buildOrbitRingPoints(64, 1.56);
  assert.equal(ring.length, 64);
  for (const pt of ring) {
    assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y) && Number.isFinite(pt.z));
  }
});
