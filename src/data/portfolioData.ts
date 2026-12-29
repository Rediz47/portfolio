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
  outcomes: string[];
  highlights: string[];
  tech: string[];
  imageKey: 'carShowcase' | 'shuzebi' | 'panel' | 'visagex';
  liveUrl?: string;
  repoUrl?: string;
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
  availability: 'Open to freelance and junior jobs.',
  email: 'lukaprogramming00@gmail.com',
  githubUrl: 'https://github.com/Rediz47',
  githubHandle: 'github.com/Rediz47',
  linkedinUrl: 'https://www.linkedin.com/in/luka-chokheli-330380373/',
  linkedinHandle: 'linkedin.com/in/luka-chokheli-330380373',
  get bio(): string {
    return `Self-taught frontend developer, ${getCurrentAge()}, based in Tbilisi. I focus on fast React apps, clean UI, and real shipping work.`;
  },
  get storyParagraphs(): string[] {
    return [
      `Self-taught frontend developer, ${getCurrentAge()}, based in Tbilisi.`,
      'I focus on fast React apps, clean UI, and real shipping work.',
    ];
  },
};

export const SKILLS: SkillItem[] = [
  { name: 'React', level: 'Proficient', category: 'Frontend' },
  { name: 'TypeScript', level: 'Proficient', category: 'Language' },
  { name: 'Tailwind', level: 'Intermediate', category: 'Styling' },
  { name: 'Motion', level: 'Intermediate', category: 'Animation' },
  { name: 'Three.js', level: 'Learning', category: '3D & WebGL' },
  { name: 'Node.js', level: 'Learning', category: 'Backend' },
];

export const TIMELINE: TimelineItem[] = [
  {
    year: '2024',
    age: 'Age 14',
    title: 'First code',
    description: '2024: first code',
  },
  {
    year: '2025',
    age: 'Age 15',
    title: 'React and 3D Car',
    description: '2025: React and 3D Car',
  },
  {
    year: '2026',
    age: 'Age 17',
    title: 'Shuzebi, Admin, Visage X',
    description: '2026: Shuzebi, Admin, Visage X',
  },
];

export const PROJECTS_DATA: ProjectMeta[] = [
  {
    id: 1,
    slug: '3d-car-showcase',
    title: '3D Car Showcase',
    year: '2025',
    role: 'Interactive 3D',
    description: 'Interactive 3D car showroom.',
    overview:
      'An interactive browser-based 3D showroom allowing visitors to inspect a vehicle from every angle with real-time paint customization and animated mechanical controls.',
    challenge:
      'Rendering a detailed 3D scene smoothly across desktop and mobile without sluggish controls or cluttered UI.',
    solution:
      'Built responsive React Three Fiber camera controls, lightweight state-driven toggles for doors and headlights, and a minimal HUD focused on the car.',
    outcomes: [
      'Live 3D paint switcher & orbit camera',
      'Animated doors and headlight toggles',
      'Desktop and mobile tuned WebGL layout',
    ],
    highlights: [
      'Real-time car paint color switcher',
      'Smooth auto-rotation and orbit camera controls',
      'Animated doors and toggleable headlights',
      'Responsive layout tuned for desktop and mobile',
    ],
    tech: ['React', 'Three.js', 'TypeScript'],
    imageKey: 'carShowcase',
    liveUrl: 'https://3d-car-web.netlify.app/',
    githubUrl: 'https://github.com/Rediz47',
    githubLabel: 'GitHub profile',
  },
  {
    id: 2,
    slug: 'shuzebi',
    title: 'Shuzebi',
    year: '2026',
    role: 'E-commerce',
    description: 'Bilingual sneaker storefront.',
    overview:
      'Shuzebi is a modern sneaker storefront crafted for smooth browsing, expressive product presentation, and fast checkout flows across multiple languages.',
    challenge:
      'Delivering rich motion and multi-language content while keeping scrolling crisp and mobile navigation effortless.',
    solution:
      'Combined React, TypeScript, Framer Motion, and Lenis smooth scrolling with modular product cards and clean responsive breakpoints.',
    outcomes: [
      'Instant EN / KA storefront language toggle',
      'Smooth scroll and responsive product views',
      'Deployed live on Netlify',
    ],
    highlights: [
      'Smooth scroll and choreographed Framer Motion transitions',
      'Multi-language storefront support',
      'Modern sneaker catalog and responsive product views',
      'Clean typography and dark luxury aesthetic',
    ],
    tech: ['React', 'TypeScript', 'Motion'],
    imageKey: 'shuzebi',
    liveUrl: 'https://shuzebi.netlify.app/',
    githubUrl: 'https://github.com/Rediz47',
    githubLabel: 'GitHub profile',
  },
  {
    id: 3,
    slug: 'shuzebi-admin',
    title: 'Shuzebi Admin',
    year: '2026',
    role: 'Admin Panel',
    description: 'Live orders & sales dashboard.',
    overview:
      'The companion operations dashboard built for Shuzebi, giving store owners a clean interface to monitor performance charts, orders, and inventory.',
    challenge:
      'Presenting data-heavy e-commerce metrics and controls calmly so the dashboard stays scannable on smaller screens.',
    solution:
      'Structured modular dashboard widgets with Recharts visualizations, crisp Lucide icons, and type-safe React state.',
    outcomes: [
      'Interactive Recharts sales & order charts',
      'Responsive sidebar and inventory views',
      'Type-safe React dashboard state',
    ],
    highlights: [
      'Shopify-inspired clean admin interface',
      'Interactive analytics charts powered by Recharts',
      'Fast inventory and order overview workflows',
      'Responsive sidebar and adaptive grid cards',
    ],
    tech: ['React', 'TypeScript', 'Recharts'],
    imageKey: 'panel',
    liveUrl: 'https://shuzebiadmin.netlify.app/',
    githubUrl: 'https://github.com/Rediz47',
    githubLabel: 'GitHub profile',
  },
  {
    id: 4,
    slug: 'visagex',
    title: 'Visage X',
    year: '2026',
    role: 'AI Web App',
    description: 'AI face landmark scanner.',
    overview:
      'Visage X is a dark-mode AI face analysis interface built around neural landmark scanning, combining clear visual feedback with precision and symmetry metrics.',
    challenge:
      'Presenting AI facial analysis metrics, scan feedback, and pricing flows in a calm, high-contrast interface without clutter.',
    solution:
      'Designed a violet-to-cyan dark aesthetic with an interactive portrait scan frame, floating symmetry readouts, theme toggle, and clear sections.',
    outcomes: [
      '468-point facial harmony scoring UI (1–10)',
      'Interactive scan frame with symmetry readouts',
      'Light and dark themes with live pricing flow',
    ],
    highlights: [
      'AI-powered 468 facial landmark harmony scoring (1–10)',
      'Animated portrait scan frame with precision and symmetry readouts',
      'Dark futuristic UI with violet-to-cyan accents and theme switch',
      'Structured analyzer, methodology, pricing, and hub views',
    ],
    tech: ['React', 'TypeScript', 'AI UI'],
    imageKey: 'visagex',
    liveUrl: 'https://visagex.online/',
    githubUrl: 'https://github.com/Rediz47',
    githubLabel: 'GitHub profile',
  },
];

export const buildResumeHtml = (): string => {
  const skillsRows = SKILLS.map(
    (s) =>
      `<li><strong>${s.name}</strong> — ${s.level} (${s.category})</li>`
  ).join('\n');

  const projectsHtml = PROJECTS_DATA.map(
    (p) => `
      <div class="item">
        <div class="item-head">
          <h3>${p.title}</h3>
          <span>${p.year} · ${p.role}</span>
        </div>
        <p>${p.overview}</p>
        <p class="meta">Outcomes: ${p.outcomes.join(' · ')}</p>
        <p class="meta">Tech: ${p.tech.join(', ')}${p.liveUrl ? ` · <a href="${p.liveUrl}">Live Demo</a>` : ''}${p.repoUrl ? ` · <a href="${p.repoUrl}">Source</a>` : ''}</p>
      </div>`
  ).join('\n');

  const timelineHtml = TIMELINE.map(
    (t) => `
      <div class="item">
        <div class="item-head">
          <h3>${t.title}</h3>
          <span>${t.year} (${t.age})</span>
        </div>
        <p>${t.description}</p>
      </div>`
  ).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${PROFILE.name} — CV</title>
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
    .item { margin-bottom: 14px; }
    .item-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; }
    .item-head h3 { margin: 0; font-size: 15px; }
    .item-head span { font-size: 12px; color: #6b7280; }
    p { margin: 4px 0; font-size: 14px; color: #374151; }
    .meta { font-size: 12px; color: #6b7280; }
    .meta a { color: #4f46e5; text-decoration: none; }
    ul.skills { columns: 2; padding-left: 18px; margin: 0; font-size: 14px; }
    @media (max-width: 560px) { ul.skills { columns: 1; } }
    @media print { body { padding: 18px; } }
  </style>
</head>
<body>
  <header>
    <h1>${PROFILE.name}</h1>
    <p class="subtitle">${PROFILE.role} · ${PROFILE.location}</p>
    <div class="contact">
      <a href="mailto:${PROFILE.email}">${PROFILE.email}</a>
      <a href="${PROFILE.githubUrl}">${PROFILE.githubHandle}</a>
      <a href="${PROFILE.linkedinUrl}">${PROFILE.linkedinHandle}</a>
    </div>
  </header>

  <section>
    <h2>Profile</h2>
    <p>${PROFILE.bio}</p>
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
    `- ${p.title} (${p.year}, ${p.role}): ${p.overview} Outcomes: ${p.outcomes.join('; ')}. Highlights: ${p.highlights.join('; ')}. Tech: ${p.tech.join(', ')}.${p.liveUrl ? ` Live Demo: ${p.liveUrl}` : ''}${p.repoUrl ? ` Source: ${p.repoUrl}` : ''}`
).join('\n')}
`;
