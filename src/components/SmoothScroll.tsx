import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';

const SmoothScroll: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Phones/tablets already get 120Hz hardware compositor momentum scrolling natively;
    // reserve Lenis smooth wheel gliding for fine pointers (laptops & desktops).
    const isTouchPrimary = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReducedMotion || isTouchPrimary) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      autoRaf: true,
      prevent: (node) =>
        Boolean(node.closest('[data-lenis-prevent], [role="dialog"], .overscroll-contain')),
    });

    (window as Window & { __lenis?: Lenis }).__lenis = lenis;

    return () => {
      lenis.destroy();
      delete (window as Window & { __lenis?: Lenis }).__lenis;
    };
  }, []);

  useEffect(() => {
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [pathname]);

  return null;
};

export default SmoothScroll;
