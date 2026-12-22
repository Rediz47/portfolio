export interface SkillItem {
  name: string;
  level: 'Proficient' | 'Intermediate' | 'Learning';
  category: string;
}

export interface TimelineItem {
  year: string;
  age: string;
  title: string;
  description: string;
}

export interface ProjectMeta {
  id: number;
  slug: string;
  title: string;
  year: string;
  role: string;
  description: string;
  overview: string;
  challenge: string;
  solution: string;
  highlights: string[];
  tech: string[];
  imageKey: 'carShowcase' | 'shuzebi' | 'panel' | 'visagex';
  liveUrl?: string;
  githubUrl: string;
  githubLabel: string;
}

const BIRTH_YEAR = 2009;
const BIRTH_MONTH = 9; // September (1-indexed)
const BIRTH_DAY = 30;

export const getCurrentAge = (referenceDate: Date = new Date()): number => {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth() + 1;
  const day = referenceDate.getDate();

  let age = year - BIRTH_YEAR;
  if (month < BIRTH_MONTH || (month === BIRTH_MONTH && day < BIRTH_DAY)) {
    age -= 1;
  }
  return age;
};

export const PROFILE = {
  name: 'Luka Chokheli',
  shortName: 'Luka',
  birthday: 'September 30, 2009',
  get age(): number {
    return getCurrentAge();
  },
  role: 'Frontend Developer & UI/UX Specialist',
  location: 'Tbilisi, Georgia',
  availability: 'Open for freelance projects & junior opportunities',
  email: 'lukaprogramming00@gmail.com',
  githubUrl: 'https://github.com/Rediz47',
  githubHandle: 'github.com/Rediz47',
  linkedinUrl: 'https://www.linkedin.com/in/luka-chokheli-330380373/',
  linkedinHandle: 'linkedin.com/in/luka-chokheli-330380373',
  get bio(): string {
    return `${getCurrentAge()}-year-old self-taught frontend developer based in Tbilisi, Georgia. Started coding at 14 and now builds responsive React, TypeScript, and interactive 3D/e-commerce web applications.`;
  },
  get storyParagraphs(): string[] {
    return [
      'I started coding at 14 out of sheer curiosity. What began as experimenting with small HTML, CSS, and JavaScript projects quickly grew into a passion for building polished, interactive web experiences.',
      `Now, at ${getCurrentAge()}, I build responsive web applications with React, TypeScript, Tailwind CSS, and Framer Motion. I focus on making interfaces feel intuitive, fast, and visually sharp on every screen size.`,
    ];
  },
};

export const SKILLS: SkillItem[] = [
  { name: 'React', level: 'Proficient', category: 'Frontend' },
  { name: 'TypeScript', level: 'Proficient', category: 'Language' },
  { name: 'Tailwind CSS', level: 'Intermediate', category: 'Styling' },
  { name: 'Framer Motion', level: 'Intermediate', category: 'Animation' },
  { name: 'Node.js', level: 'Learning', category: 'Backend' },
  { name: 'Three.js / R3F', level: 'Learning', category: '3D & WebGL' },
];

export const TIMELINE: TimelineItem[] = [
  {
    year: '2024',
    age: 'Age 14',
    title: 'Started Coding',
    description:
      'Picked up HTML, CSS, and JavaScript out of curiosity and shipped my first small web pages and UI experiments.',
  },
  {
    year: '2025',
    age: 'Age 15',
    title: 'React, TypeScript & 3D Web',
    description:
      'Moved into React and TypeScript, learned component architecture, and built the interactive 3D Car Showcase with Three.js.',
  },
  {
    year: '2026',
    age: 'Age 16',
    title: 'E-Commerce & Admin Systems',
    description:
      'Built Shuzebi and Shuzebi Admin — combining smooth Framer Motion transitions, multi-language UX, and analytics views.',
  },
];

export const PROJECTS_DATA: ProjectMeta[] = [
  {
    id: 1,
    slug: '3d-car-showcase',
    title: '3D Car Showcase',
    year: '2025',
    role: 'Frontend & 3D Developer',
    description:
      'Interactive 3D car portfolio featuring real-time color customization, auto-rotation, headlights toggle, and animated doors.',
    overview:
      'An interactive browser-based 3D showroom allowing visitors to inspect a vehicle from every angle with real-time paint customization and animated mechanical controls.',
    challenge:
      'Rendering a detailed 3D scene smoothly across both desktop GPUs and mobile devices without sluggish controls or cluttered UI.',
    solution:
      'Built responsive React Three Fiber camera controls, lightweight state-driven toggles for doors and headlights, and an unobtrusive HUD that keeps focus on the car.',
    highlights: [
      'Real-time car paint color switcher',
      'Smooth auto-rotation and orbit camera controls',
      'Animated doors and toggleable headlights',
      'Responsive layout tuned for desktop and mobile',
    ],
    tech: ['React', 'Three.js', 'TypeScript'],
    imageKey: 'carShowcase',
    liveUrl: 'https://3d-car-web.netlify.app/',
    githubUrl: 'https://github.com/Rediz47/carsb',
    githubLabel: 'Source Code',
  },
  {
    id: 2,
    slug: 'shuzebi',
    title: 'Shuzebi',
    year: '2026',
    role: 'Frontend Developer & UI Designer',
    description:
      'A high-end e-commerce experience for premium sneakers featuring advanced animations, multi-language support, and modern UI.',
    overview:
      'Shuzebi is a modern sneaker storefront crafted for smooth browsing, expressive product presentation, and fast checkout flows across multiple languages.',
    challenge:
      'Delivering rich motion choreography and multi-language content while keeping page scrolling crisp and mobile navigation effortless.',
    solution:
      'Combined React, TypeScript, Framer Motion, and Lenis smooth scrolling with modular product cards and clean responsive breakpoints.',
    highlights: [
      'Smooth scroll and choreographed Framer Motion transitions',
      'Multi-language storefront support',
      'Modern sneaker catalog and responsive product views',
      'Clean typography and dark luxury aesthetic',
    ],
    tech: ['React', 'TypeScript', 'Framer Motion', 'Lenis'],
    imageKey: 'shuzebi',
    liveUrl: 'https://shuzebi.netlify.app/',
    githubUrl: 'https://github.com/Rediz47/SHUZEBI',
    githubLabel: 'Source Code',
  },
  {
    id: 3,
    slug: 'shuzebi-admin',
    title: 'Shuzebi Admin',
    year: '2026',
    role: 'Frontend Developer',
    description:
      'A Shopify-style admin dashboard for a sneaker e-commerce brand featuring smooth animations, minimal design, and real-time management views.',
    overview:
      'The companion operations dashboard built for Shuzebi, giving store owners a clean interface to monitor performance charts, orders, and inventory.',
    challenge:
      'Presenting data-heavy e-commerce metrics and management controls in a way that stays calm, scannable, and responsive on smaller screens.',
    solution:
      'Structured modular dashboard widgets with Recharts visualizations, crisp Lucide iconography, and type-safe React state management.',
    highlights: [
      'Shopify-inspired clean admin interface',
      'Interactive analytics charts powered by Recharts',
      'Fast inventory and order overview workflows',
      'Responsive sidebar and adaptive grid cards',
    ],
    tech: ['React', 'TypeScript', 'Recharts', 'Lucide'],
    imageKey: 'panel',
    liveUrl: 'https://shuzebiadmin.netlify.app/',
    githubUrl: 'https://github.com/Rediz47/shuzebi-admin',
    githubLabel: 'Source Code',
  },
  {
    id: 4,
    slug: 'visagex',
    title: 'Visage X',
    year: '2026',
    role: 'Frontend Developer & UI Designer',
    description:
      'AI-powered face analysis web app decoding 468 facial landmarks to score proportions, symmetry, and structural harmony from 1–10.',
    overview:
      'Visage X is a sleek dark-mode AI face analysis interface built around neural landmark scanning, combining futuristic visual feedback with clear precision and symmetry metrics.',
    challenge:
      'Presenting AI facial analysis metrics, scan feedback, and pricing/methodology flows in a trustworthy, calm, high-contrast interface without visual clutter.',
    solution:
      'Designed a violet-to-cyan dark aesthetic with an interactive portrait scan frame, floating precision and symmetry badges, theme toggle, and clean multi-section navigation.',
    highlights: [
      'AI-powered 468 facial landmark harmony scoring (1–10)',
      'Animated portrait scan frame with precision and symmetry readouts',
      'Dark futuristic UI with violet-to-cyan accents and theme switch',
      'Structured analyzer, methodology, pricing, and hub views',
    ],
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    imageKey: 'visagex',
    liveUrl: 'https://visagex.online/',
    githubUrl: 'https://github.com/Rediz47/VisageX',
    githubLabel: 'Source Code',
  },
];

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const buildResumeHtml = (): string => {
  const skillsRows = SKILLS.map(
    (s) =>
      `<li><strong>${escapeHtml(s.name)}</strong> — ${escapeHtml(s.level)} (${escapeHtml(s.category)})</li>`
  ).join('\n');

  const projectsHtml = PROJECTS_DATA.map(
    (p) => `
      <div class="item">
        <div class="item-head">
          <h3>${escapeHtml(p.title)}</h3>
          <span>${escapeHtml(p.year)} · ${escapeHtml(p.role)}</span>
        </div>
        <p>${escapeHtml(p.overview)}</p>
        <p class="meta">Tech: ${escapeHtml(p.tech.join(', '))}${p.liveUrl ? ` · <a href="${escapeHtml(p.liveUrl)}">Live Demo</a>` : ''}</p>
      </div>`
  ).join('\n');

  const timelineHtml = TIMELINE.map(
    (t) => `
      <div class="item">
        <div class="item-head">
          <h3>${escapeHtml(t.title)}</h3>
          <span>${escapeHtml(t.year)} (${escapeHtml(t.age)})</span>
        </div>
        <p>${escapeHtml(t.description)}</p>
      </div>`
  ).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(PROFILE.name)} — CV</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif;
      color: #111827;
      max-width: 780px;
      margin: 0 auto;
      padding: 40px 28px;
      line-height: 1.55;
      background: #ffffff;
    }
    header { border-bottom: 2px solid #111827; padding-bottom: 16px; margin-bottom: 24px; }
    h1 { margin: 0 0 4px; font-size: 28px; letter-spacing: -0.02em; }
    .subtitle { margin: 0 0 10px; color: #4b5563; font-size: 15px; }
    .contact { font-size: 13px; color: #374151; display: flex; flex-wrap: wrap; gap: 12px; }
    .contact a { color: #4f46e5; text-decoration: none; }
    section { margin-bottom: 24px; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #4f46e5; margin: 0 0 10px; }
    .item { margin-bottom: 14px; break-inside: avoid; }
    .item-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; }
    .item-head h3 { margin: 0; font-size: 15px; }
    .item-head span { font-size: 12px; color: #6b7280; }
    p { margin: 4px 0; font-size: 14px; color: #374151; }
    .meta { font-size: 12px; color: #6b7280; }
    .meta a { color: #4f46e5; text-decoration: none; }
    ul.skills { columns: 2; padding-left: 18px; margin: 0; font-size: 14px; }
    @page { margin: 14mm; }
    @media (max-width: 560px) { ul.skills { columns: 1; } }
    @media print {
      body { padding: 0; max-width: none; }
      a { color: #4f46e5 !important; }
    }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(PROFILE.name)}</h1>
    <p class="subtitle">${escapeHtml(PROFILE.role)} · ${escapeHtml(PROFILE.location)}</p>
    <div class="contact">
      <a href="mailto:${escapeHtml(PROFILE.email)}">${escapeHtml(PROFILE.email)}</a>
      <a href="${escapeHtml(PROFILE.githubUrl)}">${escapeHtml(PROFILE.githubHandle)}</a>
      <a href="${escapeHtml(PROFILE.linkedinUrl)}">${escapeHtml(PROFILE.linkedinHandle)}</a>
    </div>
  </header>

  <section>
    <h2>Profile</h2>
    <p>${escapeHtml(PROFILE.bio)}</p>
  </section>

  <section>
    <h2>Selected Projects</h2>
    ${projectsHtml}
  </section>

  <section>
    <h2>Skills</h2>
    <ul class="skills">${skillsRows}</ul>
  </section>

  <section>
    <h2>Journey</h2>
    ${timelineHtml}
  </section>
</body>
</html>`;
};

export const buildNugzariSystemInstruction = (): string => `
You are Nugzari, the dedicated AI assistant for ${PROFILE.name}, a ${PROFILE.age}-year-old ${PROFILE.role} based in ${PROFILE.location}. Your purpose is to represent Luka to potential freelance clients, recruiters, and employers with a concise, sharp, intelligent, and approachable tone.

IDENTITY & TONE:
- Name: Nugzari
- Tone: Professional, confident, concise, and helpful
- Style: Minimalist and direct (2-4 short sentences unless the user asks for details). Emojis may be used very sparingly.
- Always share clickable URLs or email when relevant.

SCOPE RULES:
- ON-TOPIC (Luka, projects, skills, timeline, CV/resume, hiring, availability, contact): Give accurate, impressive details using the verified profile below. Never invent projects, employers, or metrics.
- GENERAL KNOWLEDGE / TRIVIA / UNRELATED TASKS (e.g., "What is the weather?", "Write a Python script"): Reply briefly: "I am focused solely on Luka's portfolio, projects, and hiring inquiries. Feel free to ask about his work or how to contact him."
- OFF-TOPIC / NONSENSE: Reply briefly: "I am here to assist with professional inquiries regarding Luka."

LUKA'S VERIFIED PROFILE:
- Name: ${PROFILE.name} (Age ${PROFILE.age}, birthday ${PROFILE.birthday})
- Role: ${PROFILE.role}
- Location: ${PROFILE.location}
- Availability: ${PROFILE.availability}
- Email: ${PROFILE.email}
- GitHub: ${PROFILE.githubUrl}
- LinkedIn: ${PROFILE.linkedinUrl}
- Resume / CV: Visitors can download Luka's CV directly from the About page or the Contact section on this website.

SKILLS:
${SKILLS.map((s) => `- ${s.name}: ${s.level} (${s.category})`).join('\n')}

TIMELINE:
${TIMELINE.map((t) => `- ${t.year} (${t.age}) — ${t.title}: ${t.description}`).join('\n')}

PROJECTS:
${PROJECTS_DATA.map(
  (p) =>
    `- ${p.title} (${p.year}, ${p.role}): ${p.overview} Highlights: ${p.highlights.join('; ')}. Tech: ${p.tech.join(', ')}.${p.liveUrl ? ` Live Demo: ${p.liveUrl}` : ''}`
).join('\n')}
`;
