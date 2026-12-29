import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Briefcase, Mail, Menu, Moon, Snowflake, Sun, User, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import SnowOverlay from './SnowOverlay';

const EASE_NAV: [number, number, number, number] = [0.22, 0.68, 0.26, 1];

type SectionId = 'work' | 'about' | 'contact';

const navItems: Array<{ key: SectionId; href: string }> = [
  { key: 'work', href: '#work' },
  { key: 'about', href: '#about' },
  { key: 'contact', href: '#contact' },
];

const navIcons: Record<SectionId, React.ReactNode> = {
  work: <Briefcase size={15} />,
  about: <User size={15} />,
  contact: <Mail size={15} />,
};

const scrollToSection = (id: SectionId | 'top') => {
  const lenis = (
    window as Window & {
      __lenis?: {
        scrollTo: (
          target: HTMLElement | number,
          opts?: { offset?: number; duration?: number }
        ) => void;
      };
    }
  ).__lenis;

  if (id === 'top') {
    if (lenis) {
      lenis.scrollTo(0, { duration: 0.9 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return;
  }

  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset: id === 'work' ? 0 : -72, duration: 0.95 });
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => (prev === (y > 50) ? prev : y > 50));
      if (y < 240) {
        setActiveSection(null);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const ids: SectionId[] = ['work', 'about', 'contact'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id as SectionId);
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, id: SectionId | 'top') => {
    event.preventDefault();
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => scrollToSection(id), 80);
      return;
    }
    scrollToSection(id);
    if (id === 'top') {
      setActiveSection(null);
      window.history.replaceState(null, '', '/');
    } else {
      setActiveSection(id);
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  return (
    <>
      <SnowOverlay enabled={snowEnabled} />
      {/* Desktop Floating Navbar */}
      <div className="fixed top-5 inset-x-0 z-40 hidden md:flex justify-center px-4 pointer-events-none">
        <motion.div
          initial={
            prefersReducedMotion
              ? false
              : { y: -86, opacity: 0, scale: 0.96 }
          }
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 0.72, delay: 0.06, ease: EASE_NAV }}
          className="pointer-events-auto w-full max-w-5xl will-change-transform"
        >
          <nav
            aria-label="Primary"
            className={`
              relative overflow-hidden px-5 py-2 rounded-full grid grid-cols-[1fr_auto_1fr] items-center gap-4
              transition-[background-color,border-color,box-shadow] duration-300 border
              ${
                scrolled
                  ? 'bg-[#e5e9f0]/95 dark:bg-zinc-900/95 border-slate-400/50 dark:border-white/20 shadow-lg shadow-slate-900/10 dark:shadow-black/50'
                  : 'bg-[#e5e9f0]/95 dark:bg-zinc-950/95 border-slate-400/45 dark:border-white/15 shadow-lg shadow-slate-900/10 dark:shadow-black/45'
              }
            `}
          >
            <motion.a
              href="#top"
              onClick={(e) => handleNavClick(e, 'top')}
              initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: EASE_NAV }}
              className="justify-self-start shrink-0 whitespace-nowrap text-xl font-bold tracking-tighter text-slate-950 dark:text-white uppercase hover:opacity-80 transition-opacity"
            >
              LP
            </motion.a>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.29, ease: EASE_NAV }}
              className="justify-self-center w-fit flex items-center gap-0.5 lg:gap-1 bg-slate-400/25 dark:bg-white/[0.08] p-1 rounded-full border border-slate-400/35 dark:border-white/10"
            >
              {navItems.map((item) => {
                const isActive = activeSection === item.key;
                return (
                  <a
                    key={item.key}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.key)}
                    className="relative px-3 lg:px-4 py-1.5 rounded-full text-xs lg:text-sm font-medium transition-colors z-10 whitespace-nowrap shrink-0"
                  >
                    {isActive && (
                      <motion.div
                        layoutId="nav-pill"
                        className="absolute inset-0 bg-white dark:bg-zinc-800 rounded-full shadow-sm dark:shadow-none"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span
                      className={`relative z-10 flex items-center gap-1.5 transition-colors duration-200 ${
                        isActive
                          ? 'text-slate-950 dark:text-white'
                          : 'text-slate-800 hover:text-slate-950 dark:text-zinc-200 dark:hover:text-white'
                      }`}
                    >
                      {navIcons[item.key]}
                      {t.nav[item.key]}
                    </span>
                  </a>
                );
              })}
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.34, ease: EASE_NAV }}
              className="justify-self-end shrink-0 flex items-center gap-1"
            >
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label="Switch language"
                className="h-9 px-2.5 rounded-full text-xs font-semibold tracking-wide text-slate-800 hover:text-slate-950 hover:bg-slate-200/75 dark:text-zinc-200 dark:hover:text-white dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                title={language === 'en' ? 'ქართულზე გადართვა' : 'Switch to English'}
              >
                {language === 'en' ? 'KA' : 'EN'}
              </button>
              <button
                type="button"
                onClick={(e) => toggleTheme(e)}
                aria-label={theme === 'dark' ? t.nav.toggleThemeLight : t.nav.toggleThemeDark}
                title={theme === 'dark' ? t.nav.toggleThemeLight : t.nav.toggleThemeDark}
                className="relative w-9 h-9 flex items-center justify-center rounded-full text-slate-800 hover:text-slate-950 hover:bg-slate-200/75 dark:text-zinc-200 dark:hover:text-white dark:hover:bg-white/10 transition-colors overflow-hidden"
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
              <div className="relative group">
                <button
                  type="button"
                  onClick={() => setSnowEnabled((prev) => !prev)}
                  className={`w-9 h-9 flex items-center justify-center rounded-full transition-colors duration-200 ${
                    snowEnabled
                      ? 'text-primary bg-primary/15'
                      : 'text-slate-800 hover:text-slate-950 hover:bg-slate-200/75 dark:text-zinc-200 dark:hover:text-white dark:hover:bg-white/10'
                  }`}
                  title={snowEnabled ? t.nav.toggleSnowOff : t.nav.toggleSnowOn}
                  aria-label={snowEnabled ? t.nav.toggleSnowOff : t.nav.toggleSnowOn}
                  aria-describedby="snow-toggle-tooltip"
                  aria-pressed={snowEnabled}
                >
                  <Snowflake size={17} />
                </button>
                <span
                  id="snow-toggle-tooltip"
                  role="tooltip"
                  className="pointer-events-none absolute right-0 top-full mt-2 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-zinc-100 dark:text-slate-900 text-xs font-medium whitespace-nowrap shadow-lg opacity-0 translate-y-1 transition-[opacity,transform] duration-150 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 z-50"
                >
                  {snowEnabled ? t.nav.toggleSnowOff : t.nav.toggleSnowOn}
                </span>
              </div>
            </motion.div>
          </nav>
        </motion.div>
      </div>

      {/* Mobile Top Bar */}
      <motion.header
        initial={prefersReducedMotion ? false : { y: -68, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, delay: 0.05, ease: EASE_NAV }}
        className="md:hidden fixed top-0 left-0 w-full z-[58] px-4 sm:px-6 h-16 flex justify-between items-center bg-[#e5e9f0] dark:bg-[#09090b] border-b border-slate-400/35 dark:border-white/10 transition-colors"
      >
        <a
          href="#top"
          onClick={(e) => handleNavClick(e, 'top')}
          className="min-h-[44px] flex items-center text-xl font-bold tracking-tighter text-slate-900 dark:text-white uppercase whitespace-nowrap shrink-0 pr-2"
        >
          LP
        </a>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Switch language"
            className="min-w-[44px] h-11 px-2.5 flex items-center justify-center rounded-full text-xs font-bold text-slate-800 dark:text-zinc-200 hover:bg-slate-200/70 dark:hover:bg-white/10 active:scale-95 transition-all"
          >
            {language === 'en' ? 'KA' : 'EN'}
          </button>
          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label={theme === 'dark' ? t.nav.toggleThemeLight : t.nav.toggleThemeDark}
            className="relative w-11 h-11 flex items-center justify-center rounded-full text-slate-800 dark:text-zinc-200 hover:bg-slate-200/70 dark:hover:bg-white/10 active:scale-95 transition-all overflow-hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ rotate: -120, scale: 0.4, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 120, scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
                className="flex items-center justify-center"
              >
                {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
              </motion.span>
            </AnimatePresence>
          </button>
          <button
            type="button"
            className="w-11 h-11 flex items-center justify-center rounded-full text-slate-800 dark:text-zinc-200 hover:bg-slate-200/70 dark:hover:bg-white/10 active:scale-95 transition-all"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </motion.header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: EASE_NAV }}
            className="fixed inset-0 z-[55] bg-[#cfd5df] dark:bg-[#09090b] pt-24 px-5 pb-[max(2rem,env(safe-area-inset-bottom))] md:hidden flex flex-col justify-between h-[100dvh]"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-2.5">
              {navItems.map((item, idx) => (
                <motion.a
                  key={item.key}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.key)}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ delay: 0.04 + idx * 0.045, duration: 0.28, ease: EASE_NAV }}
                  className={`min-h-[56px] py-3.5 px-4 rounded-2xl text-2xl font-bold tracking-tight transition-colors active:scale-[0.99] flex items-center gap-4 ${
                    activeSection === item.key
                      ? 'text-slate-900 bg-[#e5e9f0] border border-slate-400/35 dark:text-white dark:bg-white/10 dark:border-white/10'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-[#e5e9f0]/60 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-white/5'
                  }`}
                >
                  <span className="text-primary">{navIcons[item.key]}</span>
                  {t.nav[item.key]}
                </motion.a>
              ))}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.28, ease: EASE_NAV }}
              className="flex items-center justify-between gap-4 px-2 pt-4 border-t border-slate-400/25 dark:border-white/10"
            >
              <p className="text-xs font-medium text-slate-600 dark:text-zinc-400">
                Luka · Tbilisi
              </p>
              <button
                type="button"
                onClick={() => setSnowEnabled((prev) => !prev)}
                aria-label={snowEnabled ? t.nav.toggleSnowOff : t.nav.toggleSnowOn}
                aria-pressed={snowEnabled}
                className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                  snowEnabled
                    ? 'bg-primary/15 border-primary/30 text-primary'
                    : 'bg-white/70 border-slate-300 text-slate-800 dark:bg-white/5 dark:border-white/15 dark:text-zinc-200'
                }`}
              >
                <Snowflake size={14} />
                {snowEnabled ? t.nav.toggleSnowOff : t.nav.toggleSnowOn}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
