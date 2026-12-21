# Luka — Portfolio

Static build of my personal frontend developer portfolio (`Luka | Frontend Developer`).

## Structure

```text
.
├── assets/
│   ├── 1project-B_KcTDaL.png
│   ├── chatbot-lANrUrx1.png
│   ├── icon-D_q49JJH.avif
│   ├── index-Co5TStLz.js
│   ├── panel-DOOK0YSm.png
│   └── shuzebi-BBZ9_4qy.png
├── .gitignore
├── index.html
├── netlify.toml
└── README.md
```

## Notes

- All filenames in `assets/` match the exact casing referenced by `index.html` and the JS bundle for case-sensitive Linux hosting.
- This repository contains the pre-built static output (no build step required).
- `netlify.toml` publishes `.` and configures SPA fallback redirects (`/*` → `/index.html`) for routes such as `/about` and `/projects`.
