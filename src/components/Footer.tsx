import React from 'react';
import { Github, Linkedin } from 'lucide-react';

const Footer: React.FC = () => (
  <footer className="w-full py-10 px-6 border-t border-white/5 bg-black">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
      <div className="text-center md:text-left">
        <h3 className="text-xl font-bold text-white mb-2 uppercase">Luka</h3>
        <p className="text-zinc-500 text-sm">
          © {new Date().getFullYear()} Luka's Portfolio. <br className="hidden md:block" />
          Built with React, Tailwind
        </p>
      </div>
      <div className="flex items-center gap-6">
        <a
          href="https://github.com/Rediz47"
          target="_blank"
          rel="noopener noreferrer"
          className="text-zinc-400 hover:text-white transition-colors hover:scale-110 transform duration-200"
        >
          <Github size={20} />
        </a>
        <a
          href="https://www.linkedin.com/in/luka-chokheli-330380373/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-zinc-400 hover:text-white transition-colors hover:scale-110 transform duration-200"
        >
          <Linkedin size={20} />
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
