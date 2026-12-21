import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, Home, Menu, Snowflake, User, X } from 'lucide-react';

interface NavItem {
  label: 'Home' | 'About' | 'Projects';
  path: string;
}

const navItems: NavItem[] = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Projects', path: '/projects' },
];

const navIcons: Record<NavItem['label'], React.ReactNode> = {
  Home: <Home size={16} />,
  About: <User size={16} />,
  Projects: <Briefcase size={16} />,
};

const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(false);
  const location = useLocation();
  const intervalRef = useRef<number | null>(null);
  const styleRef = useRef<HTMLStyleElement | null>(null);
  const fadeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  useEffect(() => {
    const getOrCreateContainer = () => {
      let container = document.getElementById('snow-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'snow-container';
        container.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 9999;
          overflow: hidden;
          opacity: 1;
          transition: opacity 900ms ease;
        `;
        document.body.appendChild(container);
      }
      return container;
    };

    const ensureSnowStyle = () => {
      if (styleRef.current) return;
      const style = document.createElement('style');
      style.setAttribute('data-snow-style', 'true');
      style.textContent = `
        @keyframes fall {
          to {
            transform: translateY(100vh) rotate(360deg);
          }
        }
      `;
      document.head.appendChild(style);
      styleRef.current = style;
    };

    const spawnFlake = (container: HTMLElement) => {
      const flake = document.createElement('div');
      flake.style.cssText = `
        position: absolute;
        top: -10px;
        left: ${Math.random() * 100}%;
        width: 6px;
        height: 6px;
        background: white;
        border-radius: 50%;
        opacity: 0.9;
        box-shadow: 0 0 2px rgba(255,255,255,0.8);
        animation: fall ${5 + Math.random() * 3}s linear;
      `;
      container.appendChild(flake);
      window.setTimeout(() => {
        flake.remove();
      }, 8000);
    };

    if (fadeTimeoutRef.current) {
      window.clearTimeout(fadeTimeoutRef.current);
      fadeTimeoutRef.current = null;
    }

    if (snowEnabled) {
      const container = getOrCreateContainer();
      container.style.opacity = '1';
      ensureSnowStyle();
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      intervalRef.current = window.setInterval(() => spawnFlake(container), 200);
    } else {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      const container = document.getElementById('snow-container');
      if (container) {
        container.style.opacity = '0';
        fadeTimeoutRef.current = window.setTimeout(() => {
          container.remove();
          if (styleRef.current) {
            styleRef.current.remove();
            styleRef.current = null;
          }
          fadeTimeoutRef.current = null;
        }, 900);
      } else if (styleRef.current) {
        styleRef.current.remove();
        styleRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (fadeTimeoutRef.current) {
        window.clearTimeout(fadeTimeoutRef.current);
        fadeTimeoutRef.current = null;
      }
    };
  }, [snowEnabled]);

  return (
    <>
      {/* Desktop Floating Navbar */}
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-6 left-1/2 -translate-x-1/2 z-40 hidden md:block w-[85%] max-w-3xl"
      >
        <div
          className={`
            relative px-4 py-3 rounded-full grid grid-cols-[auto,1fr,auto] items-center
            transition-all duration-300 border
            ${
              scrolled
                ? 'bg-zinc-900/80 backdrop-blur-xl border-white/10 shadow-lg shadow-black/20'
                : 'bg-transparent border-transparent'
            }
          `}
        >
          {!scrolled && (
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-transparent -z-10 rounded-full blur-xl" />
          )}

          <NavLink
            to="/"
            className="justify-self-start shrink-0 text-xl font-bold tracking-tighter text-white uppercase"
          >
            LP
          </NavLink>

          <div className="justify-self-center w-fit flex items-center gap-1 bg-white/5 p-1 rounded-full border border-white/5 backdrop-blur-sm">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className="relative px-5 py-2 rounded-full text-sm font-medium transition-colors z-10"
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div
                        layoutId="nav-pill"
                        className="absolute inset-0 bg-zinc-800 rounded-full"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                    <span
                      className={`relative z-10 ${
                        isActive ? 'text-white' : 'text-zinc-400 hover:text-white'
                      } flex items-center gap-2`}
                    >
                      {navIcons[item.label]}
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </div>

          <button
            onClick={() => setSnowEnabled(!snowEnabled)}
            className="justify-self-end shrink-0 p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Toggle Snow"
          >
            <Snowflake size={18} />
          </button>
        </div>
      </motion.div>

      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 left-0 w-full z-40 px-6 py-4 flex justify-between items-center bg-background/80 backdrop-blur-md border-b border-white/5">
        <NavLink to="/" className="text-xl font-bold tracking-tighter text-white uppercase">
          Luka
        </NavLink>
        <button
          className="text-zinc-400 hover:text-white"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: '100vh' }}
            exit={{ opacity: 0, height: 0 }}
            className="fixed inset-0 z-30 bg-black pt-24 px-6 md:hidden"
          >
            <div className="flex flex-col gap-6">
              {navItems.map((item, idx) => (
                <motion.div
                  key={item.path}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <NavLink
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `text-3xl font-bold tracking-tight transition-colors flex items-center gap-3 ${
                        isActive
                          ? 'text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary'
                          : 'text-zinc-500'
                      }`
                    }
                  >
                    {navIcons[item.label]}
                    {item.label}
                  </NavLink>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
