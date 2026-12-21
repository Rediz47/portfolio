import React from 'react';
import { motion } from 'framer-motion';
import { CodeXml, Cpu, Globe, Terminal } from 'lucide-react';

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

const BentoCard: React.FC<BentoCardProps> = ({ children, className = '', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95, y: 20 }}
    whileInView={{ opacity: 1, scale: 1, y: 0 }}
    viewport={{ once: true, margin: '-50px' }}
    transition={{ duration: 0.5, delay }}
    className={`bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-3xl p-6 hover:border-white/10 transition-colors relative overflow-hidden group flex flex-col ${className}`}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    <div className="relative z-10 h-full w-full">{children}</div>
  </motion.div>
);

const skills = [
  { name: 'React', level: 'Intermediate' },
  { name: 'TypeScript', level: 'Intermediate' },
  { name: 'Tailwind', level: 'Beginner' },
  { name: 'Node.js', level: 'Learning' },
  { name: 'Three.js', level: 'Learning' },
];

const About: React.FC = () => (
  <div className="min-h-screen pt-32 pb-20 px-6 max-w-6xl mx-auto relative">
    <div className="mb-16">
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl md:text-7xl font-bold text-white mb-6"
      >
        I'm{' '}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
          Luka.
        </span>
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-xl text-zinc-400 max-w-2xl"
      >
        16 years old, learning frontend development. I work mostly with React.js and enjoy building
        websites, creating beautiful UI, and learning by actually making things.
      </motion.p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 auto-rows-min">
      <BentoCard className="md:col-span-2 md:row-span-2 min-h-[300px] justify-between bg-gradient-to-br from-zinc-900 to-black">
        <div>
          <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mb-6 text-white border border-white/10">
            <Terminal size={24} />
          </div>
          <h3 className="text-2xl font-bold text-white mb-4">The Story</h3>
          <p className="text-zinc-400 leading-relaxed text-lg">
            I started coding at 14 out of sheer curiosity. What began as experimenting with small
            projects quickly grew into a passion for building polished, interactive web
            experiences.
            <br />
            <br />
            Now, at 16, I’m creating complex web applications with modern tools and frameworks. I
            don’t just write code—I design experiences that feel intuitive, fast, and visually
            engaging.
          </p>
        </div>
        <div className="mt-8 flex gap-3 flex-wrap">
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-zinc-300">
            Self Taught
          </span>
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-zinc-300">
            Full Stack Capable
          </span>
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-zinc-300">
            UI Obsessed
          </span>
        </div>
      </BentoCard>

      <BentoCard className="md:col-span-1 md:row-span-2 min-h-[300px] bg-black border-white/10" delay={0.1}>
        <div className="flex items-center gap-3 mb-6 text-zinc-300">
          <Cpu size={20} />
          <span className="font-semibold">My Arsenal</span>
        </div>
        <ul className="space-y-3">
          {skills.map((skill) => (
            <li
              key={skill.name}
              className="flex justify-between items-center border-b border-white/5 pb-2 last:border-0 last:pb-0"
            >
              <span className="text-zinc-300 text-sm">{skill.name}</span>
              <span
                className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                  skill.level === 'Learning'
                    ? 'bg-yellow-500/10 text-yellow-500'
                    : 'bg-green-500/10 text-green-500'
                }`}
              >
                {skill.level}
              </span>
            </li>
          ))}
        </ul>
      </BentoCard>

      <BentoCard
        className="md:col-span-2 md:row-span-1 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20 min-h-[180px]"
        delay={0.2}
      >
        <div className="flex flex-col md:flex-row items-center justify-between h-full gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-red-400 text-xs font-bold uppercase tracking-widest">
                Currently Learning
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white">WebGL & 3D Experiences</h3>
            <p className="text-zinc-400 mt-2 text-sm">
              Pushing the browser to its limits with Three.js, R3F, and custom shaders.
            </p>
          </div>
          <div className="hidden md:block text-9xl opacity-10 rotate-12 select-none pointer-events-none text-white mix-blend-overlay">
            <CodeXml />
          </div>
        </div>
      </BentoCard>

      <BentoCard
        className="md:col-span-1 md:row-span-1 flex flex-col justify-center items-center text-center bg-zinc-900/60 min-h-[180px]"
        delay={0.3}
      >
        <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-3 text-blue-400">
          <Globe size={24} />
        </div>
        <h4 className="text-3xl font-bold text-white">16</h4>
        <p className="text-zinc-500 text-xs uppercase tracking-wider mt-1">Years Old</p>
        <div className="w-1/2 h-[1px] bg-white/5 my-3" />
        <p className="text-white font-medium text-sm">Georgia,Tbilisi</p>
      </BentoCard>
    </div>
  </div>
);

export default About;
