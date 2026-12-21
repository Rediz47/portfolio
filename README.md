# Luka — Portfolio

Personal frontend developer portfolio (`Luka | Frontend Developer`) built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router, and Puter.js AI chat (`Nugzari`).

## Project Structure

```text
.
├── src/
│   ├── assets/
│   │   ├── 1project.png
│   │   ├── chatbot.png
│   │   ├── icon.avif
│   │   ├── panel.png
│   │   └── shuzebi.png
│   ├── components/
│   │   ├── About.tsx
│   │   ├── Chatbot.tsx
│   │   ├── Footer.tsx
│   │   ├── Home.tsx
│   │   ├── Navbar.tsx
│   │   └── Projects.tsx
│   ├── services/
│   │   └── ai.ts
│   ├── App.tsx
│   ├── global.d.ts
│   ├── main.tsx
│   └── types.ts
├── index.html
├── netlify.toml
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Scripts

```bash
npm install      # install dependencies
npm run dev      # start Vite dev server
npm run typecheck # run TypeScript check
npm run build    # build production bundle into dist/
npm run preview  # preview production build locally
```

## Deployment

`netlify.toml` runs `npm run build`, publishes `dist`, and configures SPA fallback redirects (`/*` → `/index.html`) for client-side routes (`/about`, `/projects`).
