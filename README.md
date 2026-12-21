# Luka Chokheli — Frontend Developer Portfolio

Personal portfolio for **Luka Chokheli** (`Luka | Frontend Developer`) built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lenis smooth scroll, and an Express API powering the Nugzari AI assistant via Google Gemini.

## Features

- **Bilingual Support (`EN` / `KA`)**: Full English and Georgian localization with persistent language selection.
- **Dark & Muted Slate Light Theme**: Smooth circular reveal theme transition with persistent theme preference.
- **Projects & Case Studies**: Filterable showcase with modal case studies (`Shuzebi`, `Car Showcase`, `Visage X`, `Interactive Web Studio`).
- **Interactive Resume & Contact**: Live CV preview/download and validated contact form endpoint.
- **Nugzari AI Assistant**: Quick portfolio answers plus server-side Gemini integration via `/api/chat`.
- **Ambient Snowfall**: Lightweight sprite-cached `<canvas>` snowfall overlay.

## Getting Started

```bash
npm install
cp .env.example .env   # optional: add GEMINI_API_KEY for live Nugzari AI responses
npm run dev            # runs Express + Vite dev server on http://localhost:3000
```

## Scripts

```bash
npm run dev        # start development server (Express + Vite)
npm run typecheck  # run TypeScript type checks
npm run build      # build client bundle into dist/
npm run start      # serve production build with Express on port 3000
```
