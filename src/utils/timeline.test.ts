import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAdjacentMilestoneIndex,
  getCompactProjectLabel,
  getRailProgress,
  getTimelineDirection,
  getTimelineProjectSlugs,
} from './timeline';

test('maps known years to their shipped project slugs', () => {
  assert.deepEqual(getTimelineProjectSlugs('2024'), []);
  assert.deepEqual(getTimelineProjectSlugs('2025'), ['3d-car-showcase']);
  assert.deepEqual(getTimelineProjectSlugs('2026'), ['shuzebi', 'shuzebi-admin', 'visagex']);
});

test('falls back to optional slug for unmapped years', () => {
  assert.deepEqual(getTimelineProjectSlugs('2027', 'future-app'), ['future-app']);
  assert.deepEqual(getTimelineProjectSlugs('2027'), []);
});

test('shortens Shuzebi Admin label to match timeline wording', () => {
  assert.equal(getCompactProjectLabel('Shuzebi Admin'), 'Admin');
  assert.equal(getCompactProjectLabel('Shuzebi'), 'Shuzebi');
  assert.equal(getCompactProjectLabel('Visage X'), 'Visage X');
});

test('clamps adjacent milestone navigation within valid bounds', () => {
  assert.equal(getAdjacentMilestoneIndex(0, -1, 3), 0);
  assert.equal(getAdjacentMilestoneIndex(0, 1, 3), 1);
  assert.equal(getAdjacentMilestoneIndex(1, 1, 3), 2);
  assert.equal(getAdjacentMilestoneIndex(2, 1, 3), 2);
  assert.equal(getAdjacentMilestoneIndex(0, 1, 0), 0);
});

test('computes normalized rail progress cleanly across bounds', () => {
  assert.equal(getRailProgress(0, 3), 0);
  assert.equal(getRailProgress(1, 3), 0.5);
  assert.equal(getRailProgress(2, 3), 1);
  assert.equal(getRailProgress(5, 3), 1);
  assert.equal(getRailProgress(-2, 3), 0);
  assert.equal(getRailProgress(0, 1), 1);
});

test('determines directional wipe polarity between indices', () => {
  assert.equal(getTimelineDirection(0, 2), 1);
  assert.equal(getTimelineDirection(2, 1), -1);
  assert.equal(getTimelineDirection(1, 1), 1);
});
