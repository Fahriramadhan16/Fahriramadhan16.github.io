# Changelog

## 1.0.0 · 2026-12-27 (Production Release)

### Finalized
- **Production Release Configuration (`package.json`, `package-lock.json`, `vite.config.ts`)**:
  - Updated version to `1.0.0`.
  - Separated build targets cleanly so they never overwrite each other:
    - `npm run build` → `dist/` (`production`, `base: '/'`, `index,follow`, zero demo/admin code).
    - `npm run build:public` → `dist-public/` + `preview-public.html` (offline single-chunk production preview).
    - `npm run build:review` → `dist-review/` + `preview.html` (offline single-chunk review preview with Whisper & Admin Demo).
  - Upgraded `vite` to `7.3.8` and resolved all `npm audit` findings (`found 0 vulnerabilities`).
- **Production Whisper & Admin Strategy**:
  - Added compile-time feature flags: `VITE_APP_MODE`, `VITE_ENABLE_ADMIN_DEMO`, `VITE_ENABLE_WHISPER`, `VITE_ENABLE_SOUND`.
  - In production builds, `#/admin-demo`, `demoInbox.ts`, `WhisperModal.tsx`, and all synthetic data are completely tree-shaken and replaced with a clean **Contact** modal (`Send Email`, `Copy Email`, `Connect on LinkedIn`, `Visit GitHub`).
- **Professional Personal Branding & Case Studies (`src/config/site.ts`, `src/data/projects.ts`)**:
  - Updated bio introduction and target industries (mining, oil & gas, manufacturing, energy, corporate, technology, industrial operations).
  - Refined categories to `All`, `Web Development`, `Data Analytics`, `Information Systems`, `Database`, `Geospatial Analysis`.
  - Expanded all 7 case studies with Problem Statement, Objectives, Key Features, Implementation, Testing & Validation, Results, Limitations, and Future Improvements.
  - Added clean professional media labels (`Interface Illustration`, `Concept Preview`, `Sample Data`).
  - Renamed `Service Quality Dashboard` to `Healthcare Service Quality Dashboard` and updated skill proof links.
  - Removed unnecessary `Draft` badges on completed portfolio cards; kept honest `In Development` badge on Whisper and `Access Required` note on Streamlit.
- **Full Production SEO & Social Sharing Assets**:
  - Generated original `1200×630` `public/og-image.png` using the real approved profile photo.
  - Added `public/apple-touch-icon.png` (`180×180`), `public/favicon-32.png` (`32×32`), `public/site.webmanifest`, `public/robots.txt`, `public/sitemap.xml`, and `public/404.html`.
  - Added static Open Graph, Twitter Card (`summary_large_image`), canonical URL, and JSON-LD `Person` metadata directly in `index.html`.
  - Dynamic `robots` meta injection: `index,follow` for production builds and `noindex,nofollow` for review builds.
- **GitHub Pages CI/CD (`.github/workflows/deploy.yml`)**:
  - Added official GitHub Actions workflow using Node.js 24 LTS, `npm ci`, `typecheck`, `npm test`, production build, required asset check, `configure-pages@v5`, `upload-pages-artifact@v3`, and `deploy-pages@v4`.
- **Documentation**: Rewrote `README.md` in professional English and updated `docs/DEPLOYMENT.md`, `docs/CUSTOMIZATION.md`, `docs/CONTENT.md`, `docs/WHISPER.md`, and `docs/QA.md`.

## 0.3.0 · 2026-12-27
- Modular `src/` architecture, real profile photo (`1000×1000` WebP, EXIF stripped), CV PDF preview/download, 30 bespoke SVG mockups (`1200×675`), 10-item filterable gallery with zoom lightbox, 9 synthesized UI sounds + Test Sound/Reset, upgraded Admin Demo, and 10-viewport QA.

## 0.2.0 · 2026-12-27
- Motion for React (`motion@15.0.3`), review/public mode separation, audio volume control, typed Whisper adapter, Admin Demo, and manifest-driven portable build.

## 0.1.0 · 2026-12-27
- Initial prototype with 15 demo concepts, dark/light theme, WIB clock, and 3 synthesized Web Audio effects.
