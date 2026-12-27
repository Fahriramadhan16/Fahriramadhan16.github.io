# M. Fahri Ramadhan · Personal Portfolio (Fahri Studio v1.0.0)

Personal portfolio showcasing work in **Information Systems**, **Data Analytics**, **Database Development**, **Web Applications**, and **IT Operations** — designed for recruiters, hiring managers, and engineering teams across mining, energy, manufacturing, corporate, and technology sectors.

- **Target Live URL (GitHub Pages):** https://fahriramadhan16.github.io/
- **GitHub:** https://github.com/Fahriramadhan16
- **LinkedIn:** https://www.linkedin.com/in/muhammad-fahri-ramadhan-024b1029b/
- **Email:** ramadhanfahri329@gmail.com
- **CV PDF:** `public/assets/documents/CV-M-Fahri-Ramadhan.pdf`

> **Offline preview:** Open `preview-public.html` (production mode, zero demo tools) or `preview.html` (review mode, includes Whisper & Admin Demo simulations) directly in any modern browser with no server required.

---

## Features

- **Minimalist Editorial UI:** Centered `796 px` layout, dark & light mode with zero-flash pre-paint theme initialization, dotted outer margins, handwritten annotations (`Caveat`), `Geist Variable` typography, live `Asia/Jakarta` (WIB) clock, and 3-column structured footer.
- **Structured Case Studies (7 Projects):** Detailed documentation covering Background & Overview, Problem Statement, Objectives, Key Insight & Decisions, Key Features, My Role, Scope & Boundaries, System Workflow, Implementation & Stack, Testing & Validation, Results, Limitations, and Future Improvements — illustrated with **30 crisp `1200×675` SVG mockups** clearly labeled (`Interface Illustration`, `Concept Preview`, `Sample Data`).
- **Dynamic Multi-Category Filtering:** Filter across `All`, `Web Development`, `Data Analytics`, `Information Systems`, `Database`, and `Geospatial Analysis` with dynamic counts, URL-synced hash routing, and smooth layout animations.
- **Motion for React (`motion/react`):** Page transitions, spring-driven `layoutId` nav & filter indicators, snappy exit transitions (`0.14s`), card hover/tap polish, modal animations, swipeable gallery lightbox, animated counters, and full `prefers-reduced-motion` compliance.
- **Curated Visual Gallery:** 10 diverse visual entries across 3 categories with lazy loading, skeleton shimmer, zoom lightbox (`1×` ↔ `1.7×`), keyboard navigation, and touch swipe.
- **Built-in Profile Photo & CV Viewer:** Metadata-stripped `1000×1000` WebP portrait (automatic `FR` monogram fallback if removed) plus inline **Preview CV** modal (with new-tab fallback) and **Download CV**.
- **Production-Safe Contact Strategy:** On static GitHub Pages builds (`VITE_APP_MODE=production`), Whisper and `#/admin-demo` are completely stripped at build time and replaced with a clean **Contact** dialog (`Send Email`, `Copy Email`, `LinkedIn`, `GitHub`). Both simulations remain available locally in `review` mode.
- **Consistent Web Audio Service:** 9 subtle synthesized UI effects (`tap`, `nav`, `switch`, `back`, `modalOpen`, `modalClose`, `copy`, `success`, `error`) with master volume, mute toggle, **Test Sound**, and **Reset Preferences**.
- **SEO & Social Sharing Ready:** Static HTML metadata, canonical URL, `1200×630` Open Graph image (`og-image.png`), Twitter Card, JSON-LD `Person`, favicon, Apple touch icon, `site.webmanifest`, `robots.txt`, `sitemap.xml`, and custom `404.html`.

---

## Technology Stack

- **Framework:** React 19 + TypeScript (strict mode)
- **Build Tool:** Vite 7 (`7.3.8`, zero `npm audit` vulnerabilities)
- **Animation:** Motion for React (`motion`)
- **Icons:** Lucide React
- **Typography:** `@fontsource-variable/geist` & `@fontsource/caveat`
- **Audio:** Native Web Audio API synthesizer (zero external audio files)
- **Testing:** Node.js native test runner (`node --test`) + headless Brave CDP QA suite
- **CI/CD:** GitHub Actions → GitHub Pages (`.github/workflows/deploy.yml`)

---

## Getting Started

Requires **Node.js 22.18+ or 24 LTS** (verified on `v24.24.0`, npm `11.21.3`).

```bash
npm ci
npm run dev          # Local dev server (review mode: Whisper + Admin Demo enabled)
npm run typecheck    # Strict TypeScript check
npm test             # 11 automated unit tests
```

### Build Scripts

| Command | Mode | Output | Purpose |
| --- | --- | --- | --- |
| `npm run build` | `production` (`base: '/'`) | `dist/` | GitHub Pages production deployment (`index,follow`, zero demo/admin code) |
| `npm run build:public` | `production` (`base: './'`) | `dist-public/` + `preview-public.html` | Single-chunk offline production preview |
| `npm run build:review` | `review` (`base: './'`) | `dist-review/` + `preview.html` | Single-chunk offline review preview with Whisper & Admin Demo |
| `npm run preview` | HTTP preview | serves `dist/` | Local inspection of the exact GitHub Pages bundle |

---

## GitHub Pages Deployment

The included workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) automatically validates (`npm ci`, `npm run typecheck`, `npm test`), builds `dist/` with Node.js 24 LTS, verifies all required assets (`index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `og-image.png`, profile photo, CV PDF), and deploys to **GitHub Pages**.

See [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) for repository setup steps.

---

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # Automated CI + GitHub Pages deployment
├── public/                        # Static assets (CV PDF, profile photo, OG image, SVGs, SEO files)
├── scripts/                       # Brand/mockup generators, portable offline bundler, CDP QA scripts
├── src/
│   ├── config/site.ts             # Centralized profile, SEO, motion, sound, and feature flag config
│   ├── data/                      # Projects, experience/certifications, gallery, and isolated review demos
│   ├── services/                  # Audio synthesizer & WhisperRepository (mock + future Supabase stub)
│   ├── components/                # ProfileHeader, Navbar, ProjectCard, MediaViewer, CvModal, ContactModal
│   ├── pages/                     # HomePage, ProjectsPage, DetailPage, GalleryPage, AdminDemoPage (review)
│   ├── hooks/                     # usePreferences (theme, sound, volume, reset)
│   ├── utils/                     # Catalog filtering, hash routing, asset URL resolution
│   ├── styles/main.css            # Design tokens, dark/light theme, responsive rules (320–1920px)
│   └── main.tsx                   # App entry, MotionConfig, 3-column footer
├── tests/site.test.mjs            # 11 automated unit & asset integrity tests
└── docs/                          # QA, Deployment, Customization, Content, Assets, Whisper docs
```

---

## Customization

See [`docs/CUSTOMIZATION.md`](./docs/CUSTOMIZATION.md) for guides on updating the profile photo, CV PDF, project mockups/screenshots, animations, sound volume, and optional future Supabase integration.

---

## Contact

- **Name:** M. Fahri Ramadhan
- **Location:** Baturaja, South Sumatra, Indonesia (`Asia/Jakarta`, WIB)
- **Email:** [ramadhanfahri329@gmail.com](mailto:ramadhanfahri329@gmail.com)
- **LinkedIn:** [muhammad-fahri-ramadhan-024b1029b](https://www.linkedin.com/in/muhammad-fahri-ramadhan-024b1029b/)
- **GitHub:** [Fahriramadhan16](https://github.com/Fahriramadhan16)

---

## Attribution & License

Original portfolio source code and generated SVG mockups are © 2026 M. Fahri Ramadhan. Third-party open-source packages (`react`, `motion`, `lucide-react`, `@fontsource-variable/geist`, `@fontsource/caveat`) and their MIT/OFL licenses are listed in [`THIRD-PARTY-NOTICES.txt`](./THIRD-PARTY-NOTICES.txt). Visual gallery illustrations and cover artwork are clearly labeled as illustrative visuals and are not claimed as personal event photography.
