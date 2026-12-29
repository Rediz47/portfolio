import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import SmoothScroll from './components/SmoothScroll';
import ScrollProgress from './components/ScrollProgress';
import { preloadPortfolioImages } from './utils/projectImages';

const HashScroll: React.FC = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const timer = window.setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [hash]);

  return null;
};

function App() {
  useEffect(() => {
    preloadPortfolioImages();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${window.location.pathname}`;
    const ogImageUrl = `${origin}/assets/og-preview.jpg`;

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = canonicalUrl;

    const setMeta = (selector: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        const propMatch = selector.match(/property="([^"]+)"/);
        const nameMatch = selector.match(/name="([^"]+)"/);
        if (propMatch) el.setAttribute('property', propMatch[1]);
        if (nameMatch) el.setAttribute('name', nameMatch[1]);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('meta[property="og:url"]', canonicalUrl);
    setMeta('meta[property="og:image"]', ogImageUrl);
    setMeta('meta[name="twitter:image"]', ogImageUrl);
  }, []);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <MotionConfig reducedMotion="user">
          <Router>
            <SmoothScroll />
            <ScrollProgress />
            <HashScroll />
            <div className="min-h-[100svh] bg-background text-slate-900 dark:text-white relative overflow-x-clip flex flex-col transition-colors duration-200">
              {/* Static ambient radial gradients (compositor-friendly) */}
              <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
                <div
                  className="absolute w-[340px] h-[340px] sm:w-[540px] sm:h-[540px] rounded-full opacity-55 dark:opacity-75"
                  style={{
                    top: '4%',
                    left: '2%',
                    background:
                      'radial-gradient(circle, rgba(99, 102, 241, 0.22) 0%, rgba(99, 102, 241, 0.08) 42%, transparent 72%)',
                  }}
                />
                <div
                  className="absolute w-[340px] h-[340px] sm:w-[540px] sm:h-[540px] rounded-full opacity-55 dark:opacity-70"
                  style={{
                    top: '42%',
                    right: '2%',
                    background:
                      'radial-gradient(circle, rgba(168, 85, 247, 0.16) 0%, rgba(168, 85, 247, 0.05) 45%, transparent 72%)',
                  }}
                />
              </div>

              <Navbar />
              <div className="relative flex flex-col flex-1">
                <main className="flex-1">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/projects" element={<Navigate to="/#work" replace />} />
                    <Route path="/about" element={<Navigate to="/#about" replace />} />
                    <Route path="/contact" element={<Navigate to="/#contact" replace />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </main>
                <Footer />
              </div>

              <Chatbot />
            </div>
          </Router>
        </MotionConfig>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
