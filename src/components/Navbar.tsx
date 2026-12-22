import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, Home, Mail, Menu, Moon, Snowflake, Sun, User, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useModalAccessibility } from '../hooks/useModalAccessibility';
import SnowOverlay from './SnowOverlay';

interface NavItem {
  key: 'home' | 'about' | 'projects' | 'contact';
  path: string;
}

const navItems: NavItem[] = [
  { key: 'home', path: '/' },
  { key: 'about', path: '/about' },
  { key: 'projects', path: '/projects' },
  { key: 'contact', path: '/contact' },
];

const navIcons: Record<NavItem['key'], React.ReactNode> = {
  home: <Home size={15} />,
  about: <User size={15} />,
  projects: <Briefcase size={15} />,
  contact: <Mail size={15} />,
};

const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(false);
  const location = useLocation();
  const mobileShellRef = useRef<HTMLDivElement | null>(null);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 50;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useModalAccessibility({
    isOpen: mobileOpen,
    onClose: () => setMobileOpen(false),
    containerRef: mobileShellRef,
    initialFocusRef: mobileToggleRef,
  });

  return (
    <>
      <SnowOverlay enabled={snowEnabled} />
      {/* Desktop Floating Navbar */}
      <div className="fixed top-5 inset-x-0 z-40 hidden md:flex justify-center px-4 pointer-events-none">
        <motion.div
          initial={{ y: -64, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto w-full max-w-5xl"
        >
          <nav
            aria-label="Primary"
            className={`
              relative px-5 py-2 rounded-full grid grid-cols-[auto_1fr_auto] items-center gap-4
              transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 border
              ${
                scrolled
                  ? 'bg-[#dce1ea]/92 dark:bg-zinc-900/90 backdrop-blur-md border-slate-400/40 dark:border-white/10 shadow-lg shadow-slate-900/10 dark:shadow-black/25'
                  : 'bg-[#dce1ea]/80 dark:bg-zinc-950/60 backdrop-blur-md border-slate-400/35 dark:border-white/5'
              }
            `}
          >
            <NavLink
              to="/"
              className="justify-self-start shrink-0 whitespace-nowrap text-xl font-bold tracking-tighter text-slate-900 dark:text-white uppercase hover:opacity-80 transition-opacity"
            >
              LP
            </NavLink>

            <div className="justify-self-center w-fit flex items-center gap-0.5 lg:gap-1 bg-slate-400/25 dark:bg-white/5 p-1 rounded-full border border-slate-400/30 dark:border-white/5">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className="relative px-2.5 lg:px-4 py-1.5 rounded-full text-xs lg:text-sm font-medium transition-colors z-10 whitespace-nowrap shrink-0"
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.div
                          layoutId="nav-pill"
                          className="absolute inset-0 bg-[#e4e8f0] dark:bg-zinc-800 rounded-full shadow-sm dark:shadow-none"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span
                        className={`relative z-10 ${
                          isActive
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white'
                        } flex items-center gap-1.5 transition-colors duration-200`}
                      >
                        {navIcons[item.key]}
                        {t.nav[item.key]}
                      </span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>

            <div className="justify-self-end shrink-0 flex items-center gap-1">
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label="Switch language"
                className="h-9 px-2.5 rounded-full text-xs font-semibold tracking-wide text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                title={language === 'en' ? 'ქართულზე გადართვა' : 'Switch to English'}
              >
                {language === 'en' ? 'KA' : 'EN'}
              </button>
              <button
                type="button"
                onClick={(e) => toggleTheme(e)}
                aria-label={theme === 'dark' ? t.nav.toggleThemeLight : t.nav.toggleThemeDark}
                title={theme === 'dark' ? t.nav.toggleThemeLight : t.nav.toggleThemeDark}
                className="relative w-9 h-9 flex items-center justify-center rounded-full text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors overflow-hidden"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={theme}
                    initial={{ rotate: -120, scale: 0.4, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 120, scale: 0.4, opacity: 0 }}
                    transition={{ duration: 0.38, ease: [0.32, 0.72, 0, 1] }}
                    className="flex items-center justify-center"
                  >
                    {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
                  </motion.span>
                </AnimatePresence>
              </button>
              <button
                type="button"
                onClick={() => setSnowEnabled((prev) => !prev)}
                className={`w-9 h-9 flex items-center justify-center rounded-full transition-colors duration-200 ${
                  snowEnabled
                    ? 'text-primary bg-primary/15'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/10'
                }`}
                title={t.nav.toggleSnow}
                aria-label={t.nav.toggleSnow}
                aria-pressed={snowEnabled}
              >
                <Snowflake size={17} />
              </button>
            </div>
          </nav>
        </motion.div>
      </div>

      {/* Mobile Shell (header + overlay share focus-trap container when menu is open) */}
      <div
        ref={mobileShellRef}
        className="md:hidden"
        role={mobileOpen ? 'dialog' : undefined}
        aria-modal={mobileOpen ? 'true' : undefined}
        aria-label={mobileOpen ? 'Mobile navigation' : undefined}
      >
        {/* Mobile Top Bar */}
        <header className="fixed top-0 left-0 w-full z-40 px-4 sm:px-6 h-16 flex justify-between items-center bg-[#e5e9f0]/92 dark:bg-background/90 backdrop-blur-md border-b border-slate-400/30 dark:border-white/5 transition-colors">
          <NavLink
            to="/"
            className="text-xl font-bold tracking-tighter text-slate-900 dark:text-white uppercase whitespace-nowrap shrink-0"
          >
            Luka
          </NavLink>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Switch language"
              className="h-10 px-2.5 flex items-center justify-center rounded-full text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
            >
              {language === 'en' ? 'KA' : 'EN'}
            </button>
            <button
              type="button"
              onClick={(e) => toggleTheme(e)}
              aria-label={theme === 'dark' ? t.nav.toggleThemeLight : t.nav.toggleThemeDark}
              className="relative w-10 h-10 flex items-center justify-center rounded-full text-slate-700 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -120, scale: 0.4, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 120, scale: 0.4, opacity: 0 }}
                  transition={{ duration: 0.38, ease: [0.32, 0.72, 0, 1] }}
                  className="flex items-center justify-center"
                >
                  {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                </motion.span>
              </AnimatePresence>
            </button>
            <button
              ref={mobileToggleRef}
              type="button"
              className="w-11 h-11 flex items-center justify-center rounded-full text-slate-700 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </header>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-0 z-30 bg-[#cfd5df]/97 dark:bg-black/95 backdrop-blur-md pt-24 px-6 pb-10 flex flex-col justify-between h-[100dvh]"
            >
              <nav aria-label="Mobile" className="flex flex-col gap-3">
                {navItems.map((item, idx) => (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <NavLink
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `py-3 px-4 rounded-2xl text-2xl font-bold tracking-tight transition-colors flex items-center gap-4 ${
                          isActive
                            ? 'text-slate-900 bg-[#e5e9f0] border border-slate-400/35 dark:text-white dark:bg-white/10 dark:border-white/10'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-[#e5e9f0]/60 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/5'
                        }`
                      }
                    >
                      <span className="text-primary">{navIcons[item.key]}</span>
                      {t.nav[item.key]}
                    </NavLink>
                  </motion.div>
                ))}
              </nav>

              <div className="flex items-center justify-between px-4">
                <p className="text-xs text-slate-500 dark:text-zinc-500">
                  Luka · Frontend Developer
                </p>
                <button
                  type="button"
                  onClick={() => setSnowEnabled((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    snowEnabled
                      ? 'bg-primary/15 border-primary/30 text-primary'
                      : 'bg-slate-100 border-slate-200 text-slate-600 dark:bg-white/5 dark:border-white/10 dark:text-zinc-400'
                  }`}
                >
                  <Snowflake size={14} />
                  {t.nav.toggleSnow}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default Navbar;
