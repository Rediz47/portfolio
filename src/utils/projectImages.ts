import carShowcaseImg from '../assets/1project.webp';
import shuzebiImg from '../assets/shuzebi.webp';
import panelImg from '../assets/panel.webp';
import visagexImg from '../assets/visagex.webp';
import chatbotAvatarImg from '../assets/chatbot.webp';
import type { Project } from '../types';

export const PROJECT_IMAGES: Record<Project['imageKey'], string> = {
  carShowcase: carShowcaseImg,
  shuzebi: shuzebiImg,
  panel: panelImg,
  visagex: visagexImg,
};

// Lightweight silent video loops served from /public/videos/*.mp4
// (3D Car Showcase falls back to its crisp static screenshot until a screen recording is added at /public/videos/car-showcase.mp4)
export const PROJECT_VIDEOS: Partial<Record<Project['imageKey'], string>> = {
  shuzebi: '/videos/shuzebi-duo.mp4',
  panel: '/videos/panel.mp4',
  visagex: '/videos/visagex.mp4',
};

export const PROJECT_ALPHA_VIDEOS: Partial<Record<Project['imageKey'], string>> = {};

export const PROJECT_VIDEO_POSTERS: Partial<Record<Project['imageKey'], string>> = {
  shuzebi: '/videos/shuzebi-duo-poster.webp',
};

export const CHATBOT_AVATAR = chatbotAvatarImg;

// Retain references so decoded bitmaps stay warm in browser memory across route changes
const preloadedImages: HTMLImageElement[] = [];
let didStartPreload = false;

export const preloadPortfolioImages = (): void => {
  if (typeof window === 'undefined' || didStartPreload) return;
  didStartPreload = true;

  const startDecode = () => {
    const urls = [
      ...Object.values(PROJECT_IMAGES),
      ...Object.values(PROJECT_VIDEO_POSTERS).filter((v): v is string => Boolean(v)),
      CHATBOT_AVATAR,
    ];
    for (const url of urls) {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {
          // Ignore decode rejection for browsers/conditions that defer off-DOM decoding
        });
      }
      preloadedImages.push(img);
    }
  };

  // Let initial hero mount paint at full frame rate before warming offscreen project bitmaps
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(startDecode, { timeout: 900 });
  } else {
    window.setTimeout(startDecode, 320);
  }
};
