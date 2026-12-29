export interface VideoPlaybackState {
  canPlay: boolean;
  isInView: boolean;
  isDocumentHidden: boolean;
}

export const shouldPlayViewportVideo = (state: VideoPlaybackState): boolean =>
  state.canPlay && state.isInView && !state.isDocumentHidden;

export const getEffectiveShaderPixelRatio = (
  devicePixelRatio: number,
  isSoftwareGl: boolean,
  maxHardwareDpr = 1.25
): number => {
  if (isSoftwareGl) return 1;
  const safeDpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  return Math.min(safeDpr, maxHardwareDpr);
};

export const getEffectiveCanvasPixelRatio = (
  devicePixelRatio: number,
  maxDpr = 1.5
): number => {
  const safeDpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  return Math.min(safeDpr, maxDpr);
};
