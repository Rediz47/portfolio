import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getEffectiveCanvasPixelRatio,
  getEffectiveShaderPixelRatio,
  shouldPlayViewportVideo,
} from './mediaPerformance';

test('shouldPlayViewportVideo only plays when visible and foregrounded', () => {
  assert.equal(
    shouldPlayViewportVideo({
      canPlay: true,
      isInView: true,
      isDocumentHidden: false,
    }),
    true
  );

  assert.equal(
    shouldPlayViewportVideo({
      canPlay: true,
      isInView: false,
      isDocumentHidden: false,
    }),
    false
  );

  assert.equal(
    shouldPlayViewportVideo({
      canPlay: true,
      isInView: true,
      isDocumentHidden: true,
    }),
    false
  );
});

test('getEffectiveShaderPixelRatio caps high-DPI fill rate while keeping 1x on software WebGL', () => {
  assert.equal(getEffectiveShaderPixelRatio(2, true), 1);
  assert.equal(getEffectiveShaderPixelRatio(3, false), 1.25);
  assert.equal(getEffectiveShaderPixelRatio(1, false), 1);
  assert.equal(getEffectiveShaderPixelRatio(0, false), 1);
});

test('getEffectiveCanvasPixelRatio bounds 2D canvas supersampling for steady 60fps scroll', () => {
  assert.equal(getEffectiveCanvasPixelRatio(1), 1);
  assert.equal(getEffectiveCanvasPixelRatio(2), 1.5);
  assert.equal(getEffectiveCanvasPixelRatio(3), 1.5);
  assert.equal(getEffectiveCanvasPixelRatio(0), 1);
});
