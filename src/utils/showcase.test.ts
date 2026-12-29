import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLIP_FULL_INSET,
  CLIP_VIEWPORT_FULL,
  extractHostname,
  formatProjectIndex,
  getShowcaseAccent,
  getShowcaseProgressRatio,
  getShutterClipInitial,
  getStepDirection,
  getSwipeDelta,
  getViewportClipInitial,
  getWrappedProjectIndex,
  orderFeaturedProjects,
  resolveProjectSourceLink,
} from './showcase';

test('getWrappedProjectIndex wraps forward and backward safely', () => {
  assert.equal(getWrappedProjectIndex(0, -1, 4), 3);
  assert.equal(getWrappedProjectIndex(3, 1, 4), 0);
  assert.equal(getWrappedProjectIndex(1, 2, 4), 3);
  assert.equal(getWrappedProjectIndex(0, 5, 4), 1);
  assert.equal(getWrappedProjectIndex(2, -6, 4), 0);
  assert.equal(getWrappedProjectIndex(0, 1, 0), 0);
});

test('getStepDirection returns forward or backward direction reliably', () => {
  assert.equal(getStepDirection(0, 2), 1);
  assert.equal(getStepDirection(3, 1), -1);
  assert.equal(getStepDirection(3, 0, 1), 1);
  assert.equal(getStepDirection(0, 3, -1), -1);
});

test('getShutterClipInitial returns opposing directional rounded-aperture insets', () => {
  assert.equal(CLIP_FULL_INSET, 'inset(0% 0% 0% 0% round 16px)');
  assert.equal(getShutterClipInitial(1), 'inset(6% 0% 6% 100% round 22px)');
  assert.equal(getShutterClipInitial(-1), 'inset(6% 100% 6% 0% round 22px)');
});

test('getViewportClipInitial returns flush directional shutter insets without notched corners', () => {
  assert.equal(CLIP_VIEWPORT_FULL, 'inset(0% 0% 0% 0%)');
  assert.equal(getViewportClipInitial(1), 'inset(4% 0% 4% 100%)');
  assert.equal(getViewportClipInitial(-1), 'inset(4% 100% 4% 0%)');
});

test('formatProjectIndex formats indices cleanly with leading zero padding', () => {
  assert.equal(formatProjectIndex(0), '01');
  assert.equal(formatProjectIndex(3), '04');
  assert.equal(formatProjectIndex(9), '10');
  assert.equal(formatProjectIndex(-2), '01');
});

test('getSwipeDelta maps horizontal drag distance to directional step', () => {
  assert.equal(getSwipeDelta(-80), 1);
  assert.equal(getSwipeDelta(80), -1);
  assert.equal(getSwipeDelta(-30), 0);
  assert.equal(getSwipeDelta(20), 0);
  assert.equal(getSwipeDelta(-50, 50), 1);
});

test('extractHostname returns clean domain names without protocol or www', () => {
  assert.equal(extractHostname('https://shuzebi.netlify.app/'), 'shuzebi.netlify.app');
  assert.equal(extractHostname('https://www.visagex.online/analyzer'), 'visagex.online');
  assert.equal(extractHostname(undefined), 'preview.local');
});

test('orderFeaturedProjects orders flagship slugs first', () => {
  const input = [
    { slug: '3d-car-showcase' },
    { slug: 'shuzebi' },
    { slug: 'shuzebi-admin' },
    { slug: 'visagex' },
  ];
  const ordered = orderFeaturedProjects(input).map((item) => item.slug);
  assert.deepEqual(ordered, ['shuzebi', 'visagex', 'shuzebi-admin', '3d-car-showcase']);
});

test('getShowcaseAccent falls back gracefully for unknown slugs', () => {
  assert.ok(getShowcaseAccent('visagex').gradientBar.includes('#8b5cf6'));
  assert.equal(getShowcaseAccent('visagex').fiberColor, '#8b5cf6');
  assert.equal(getShowcaseAccent('shuzebi').fiberColor, '#c8d3e3');
  assert.equal(getShowcaseAccent('shuzebi').lightFiberColor, '#475569');
  assert.equal(getShowcaseAccent('shuzebi-admin').fiberColor, '#c8d3e3');
  assert.equal(getShowcaseAccent('3d-car-showcase').fiberColor, '#e5484d');
  assert.equal(getShowcaseAccent('unknown-slug'), getShowcaseAccent('shuzebi'));
});

test('resolveProjectSourceLink distinguishes dedicated repositories from profile fallback', () => {
  assert.deepEqual(
    resolveProjectSourceLink({
      repoUrl: 'https://github.com/Rediz47/shuzebi',
      githubUrl: 'https://github.com/Rediz47',
    }),
    {
      href: 'https://github.com/Rediz47/shuzebi',
      isDedicatedRepo: true,
      labelKey: 'sourceCode',
    }
  );
  assert.deepEqual(
    resolveProjectSourceLink({
      githubUrl: 'https://github.com/Rediz47',
    }),
    {
      href: 'https://github.com/Rediz47',
      isDedicatedRepo: false,
      labelKey: 'githubProfile',
    }
  );
  assert.deepEqual(
    resolveProjectSourceLink({
      repoUrl: '   ',
      githubUrl: 'https://github.com/Rediz47',
    }),
    {
      href: 'https://github.com/Rediz47',
      isDedicatedRepo: false,
      labelKey: 'githubProfile',
    }
  );
});

test('getShowcaseProgressRatio returns clamped ratios for progress hairline', () => {
  assert.equal(getShowcaseProgressRatio(0, 4), 0.25);
  assert.equal(getShowcaseProgressRatio(1, 4), 0.5);
  assert.equal(getShowcaseProgressRatio(3, 4), 1);
  assert.equal(getShowcaseProgressRatio(-2, 4), 0.25);
  assert.equal(getShowcaseProgressRatio(10, 4), 1);
  assert.equal(getShowcaseProgressRatio(0, 0), 0);
});

