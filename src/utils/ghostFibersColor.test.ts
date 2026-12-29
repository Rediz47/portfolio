import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDerivedFiberColors,
  parseHexRgb,
  stepColorRgb,
} from './ghostFibersColor';
import { SHOWCASE_ACCENTS, getShowcaseAccent } from './showcase';

test('parseHexRgb parses 6-digit and 3-digit hex strings and rejects invalid inputs', () => {
  const platinum = parseHexRgb('#c8d3e3');
  assert.ok(platinum);
  assert.ok(Math.abs(platinum[0] - 200 / 255) < 1e-4);
  assert.ok(Math.abs(platinum[1] - 211 / 255) < 1e-4);
  assert.ok(Math.abs(platinum[2] - 227 / 255) < 1e-4);

  const short = parseHexRgb('#fff');
  assert.deepEqual(short, [1, 1, 1]);

  assert.equal(parseHexRgb('not-a-color'), null);
});

test('stepColorRgb fades smoothly toward target and snaps cleanly when settled', () => {
  const start: [number, number, number] = [0.85, 0.65, 0.4];
  const target: [number, number, number] = [0.55, 0.36, 0.96];

  const step1 = stepColorRgb(start, target, 0.016, 0.22);
  assert.equal(step1.settled, false);
  assert.ok(step1.next[0] < start[0] && step1.next[0] > target[0]);
  assert.ok(step1.next[2] > start[2] && step1.next[2] < target[2]);

  const done = stepColorRgb(start, target, 3.0, 0.22);
  assert.equal(done.settled, true);
  assert.deepEqual(done.next, target);
});

test('computeDerivedFiberColors brightens core highlights in dark mode and darkens ink in light mode', () => {
  const base: [number, number, number] = [0.85, 0.65, 0.4];
  const dark = computeDerivedFiberColors(base, false);
  const light = computeDerivedFiberColors(base, true);

  assert.ok(dark.line[0] > base[0]);
  assert.ok(dark.secondary[0] < base[0]);
  assert.ok(light.line[0] < base[0]);
  assert.ok(light.secondary[0] < base[0]);
});

test('showcase brand fiber colors match the refined palette per project', () => {
  assert.equal(SHOWCASE_ACCENTS.shuzebi.fiberColor, '#c8d3e3');
  assert.equal(SHOWCASE_ACCENTS['shuzebi-admin'].fiberColor, '#c8d3e3');
  assert.equal(SHOWCASE_ACCENTS.visagex.fiberColor, '#8b5cf6');
  assert.equal(SHOWCASE_ACCENTS['3d-car-showcase'].fiberColor, '#e5484d');
  assert.equal(getShowcaseAccent('unknown').fiberColor, '#c8d3e3');
});
