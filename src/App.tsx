import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/Navbar';
import Home from './components/Home';
import About from './components/About';
import Projects from './components/Projects';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import ContactSection from './components/ContactSection';
import SmoothScroll from './components/SmoothScroll';
import ScrollProgress from './components/ScrollProgress';
import { preloadPortfolioImages } from './utils/projectImages';

const pageTransition = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const },
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} {...pageTransition}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/projects" element={<Projects />} />
          <Route
            path="/contact"
            element={
              <div className="min-h-[100svh] pt-24 sm:pt-28">
                <ContactSection id="contact-page" compact />
              </div>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
};

function App() {
  useEffect(() => {
    preloadPortfolioImages();
  }, []);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <MotionConfig reducedMotion="user">
          <Router>
            <SmoothScroll />
            <ScrollProgress />
            <div className="min-h-[100svh] bg-background text-slate-900 dark:text-white relative overflow-x-clip flex flex-col transition-colors duration-200">
              {/* Zero-blur GPU ambient radial gradients */}
              <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
                <div
                  className="absolute w-[340px] h-[340px] sm:w-[540px] sm:h-[540px] rounded-full opacity-55 dark:opacity-75 animate-blob"
                  style={{
                    top: '4%',
                    left: '2%',
                    background:
                      'radial-gradient(circle, rgba(99, 102, 241, 0.22) 0%, rgba(99, 102, 241, 0.08) 42%, transparent 72%)',
                  }}
                />
                <div
                  className="absolute w-[340px] h-[340px] sm:w-[540px] sm:h-[540px] rounded-full opacity-55 dark:opacity-70 animate-blob animation-delay-2000"
                  style={{
                    top: '42%',
                    right: '2%',
                    background:
                      'radial-gradient(circle, rgba(168, 85, 247, 0.16) 0%, rgba(168, 85, 247, 0.05) 45%, transparent 72%)',
                  }}
                />
              </div>

              {/* Content */}
              <div className="relative z-10 flex flex-col flex-1">
                <Navbar />
                <main className="flex-1">
                  <AnimatedRoutes />
                </main>
                <Footer />
              </div>

              {/* AI Chatbot */}
              <Chatbot />
            </div>
          </Router>
        </MotionConfig>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
