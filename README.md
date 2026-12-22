# Luka Chokheli — Frontend Developer Portfolio

Personal portfolio for **Luka Chokheli** (`Luka | Frontend Developer`) built with React 19, TypeScript, Vite, compiled Tailwind CSS, Framer Motion, Lenis smooth scroll, and shared API handlers running identically on **Express** and **Netlify Functions** (powering the Nugzari AI assistant via Google Gemini and real contact form delivery via Resend or HTTPS webhook).

## Features

- **Bilingual Support (`EN` / `KA`)**: Full English and Georgian localization with persistent language selection and single-source-of-truth English project copy.
- **Dark & Muted Slate Light Theme**: Smooth circular View Transition theme reveal with persistent theme preference.
- **Projects & Case Studies**: Filterable showcase with accessible modal case studies (`3D Car Showcase`, `Shuzebi`, `Shuzebi Admin`, `Visage X`).
- **Interactive Resume & Contact**: Live CV preview, Save-as-PDF print view, HTML download, and rate-limited contact form with Resend/webhook delivery, honeypot spam protection, and pre-filled `mailto:` fallback when delivery isn't configured.
- **Nugzari AI Assistant**: Quick portfolio answers plus server-side Gemini integration via `/api/chat` with rate limiting and request timeouts.
- **Ambient Snowfall**: Lightweight sprite-cached `<canvas>` snowfall overlay that pauses on hidden tabs and respects `prefers-reduced-motion`.
- **Accessibility**: Focus-trapped modals with Escape handling, stacked-safe scroll locking, and focus restoration.

## Getting Started

```bash
npm install
cp .env.example .env   # optional: add GEMINI_API_KEY and RESEND_API_KEY (or CONTACT_WEBHOOK_URL)
npm run dev            # runs Express + Vite dev server on http://localhost:3000
```

### Environment Variables

See [`.env.example`](./.env.example):

- `GEMINI_API_KEY` — enables live Nugzari AI responses on `/api/chat`
- `GEMINI_MODEL` — optional model override (defaults to `gemini-helium`)
- `RESEND_API_KEY` — enables real email delivery on `/api/contact` via [Resend](https://resend.com)
- `CONTACT_TO_EMAIL` — optional recipient override (defaults to `PROFILE.email`)
- `CONTACT_FROM_EMAIL` — optional verified sender address for Resend
- `CONTACT_WEBHOOK_URL` — alternative HTTPS webhook delivery for `/api/contact` when `RESEND_API_KEY` is unset
- `PORT` — Express server port (default `3000`)
- `TRUST_PROXY` — set to `1` when hosting Express behind a single reverse proxy

> When neither `RESEND_API_KEY` nor `CONTACT_WEBHOOK_URL` is set, `/api/contact` honestly returns `503` (`CONTACT_NOT_CONFIGURED`) and the UI prompts the visitor with a one-click pre-filled email button instead of pretending the message was delivered.

## Scripts

```bash
npm run dev           # start development server (Express + Vite middleware)
npm run typecheck     # typecheck client, Express server, and Netlify Functions
npm run build         # build client bundle (dist/) and compiled server (dist-server/)
npm run build:server  # compile server TypeScript into dist-server/
npm run start         # serve production build with compiled Node server on port 3000
```

## Deployment

- **Netlify**: Configured via `netlify.toml`. Builds `dist/` and deploys `netlify/functions/chat.ts`, `netlify/functions/contact.ts`, and `netlify/functions/not-found.ts` with `/api/*` redirects placed ahead of the SPA fallback. Configure env vars in Netlify site settings.
- **Node / Express**: Run `npm run build` followed by `npm start`. Both runtimes share the exact same handlers in `server/`.
