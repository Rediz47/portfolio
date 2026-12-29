import React from 'react';
import { motion } from 'framer-motion';
import { Github, Linkedin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { PROFILE } from '../data/portfolioData';
import { DividerDraw } from './ScrollReveal';

const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="relative w-full pt-8 pb-[max(5rem,calc(env(safe-area-inset-bottom)+4.5rem))] sm:py-10 px-4 sm:px-6 bg-[#cfd6e2]/65 dark:bg-black/90 transition-colors overflow-hidden">
      <DividerDraw className="absolute top-0 inset-x-0" origin="center" />
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ delay: 0.08, duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-5 sm:gap-6"
      >
        <div className="text-center sm:text-left">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-1.5 uppercase tracking-tight">
            LP
          </h3>
          <p className="text-slate-500 dark:text-zinc-500 text-xs sm:text-sm leading-relaxed">
            © {new Date().getFullYear()} Luka's Portfolio. <br className="hidden sm:block" />
            {t.footer.builtWith}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            className="w-11 h-11 flex items-center justify-center rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/10 transition-all duration-200"
          >
            <Github size={20} />
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
            className="w-11 h-11 flex items-center justify-center rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/10 transition-all duration-200"
          >
            <Linkedin size={20} />
          </a>
        </div>
      </motion.div>
    </footer>
  );
};

export default Footer;
