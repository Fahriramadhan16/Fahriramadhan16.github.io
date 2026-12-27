# Final Quality Assurance Report · Fahri Studio v1.0.0

Seluruh angka di bawah berasal dari pengujian lokal aktual pada **27 Desember 2026**.

## Build Targets & Bundle Sizes

| Target | Command | Output | JS (raw / gzip) | CSS (raw / gzip) | Robots |
| --- | --- | --- | --- | --- | --- |
| GitHub Pages Production | `npm run build` | `dist/` (`base: '/'`) | `392.74 kB` / `128.97 kB` (+3 lazy Motion chunks: `37.45 + 15.09 + 2.91 kB`) | `32.78 kB` / `8.57 kB` | `index,follow` |
| Offline Production Preview | `npm run build:public` | `dist-public/` + `preview-public.html` (`2.0 MB`) | `447.42 kB` / `145.86 kB` (1 chunk inline) | `32.75 kB` / `8.56 kB` | `index,follow` |
| Offline Review Preview | `npm run build:review` | `dist-review/` + `preview.html` (`2.6 MB`) | `473.56 kB` / `154.10 kB` (1 chunk inline) | `32.75 kB` / `8.56 kB` | `noindex,nofollow` |

## Security, Dependency Audit & Automated Tests

- **`npm audit`**: **`found 0 vulnerabilities`** (setelah upgrade `vite` ke `7.3.8`).
- **`npm run typecheck`**: **PASS** (`tsc --noEmit` strict mode).
- **`npm test`**: **11 / 11 PASS** (~256 ms).
- **Production Leak Scan (`dist/`, `dist-public/`, `preview-public.html`)**: **0 temuan** untuk `photo-0.webp`, `Forma ERP`, `Atlas Lab`, `Open Campus`, `syn-001`, `Synthetic note`, `demo-cert-template`, `Sample Verified Credential`, `877 7665 0252`, `service_role`, `AdminDemoPage`, `WhisperModal`, dan `Simulate send`.

## Headless Brave Production QA (`node scripts/qa-prod-cdp.mjs`)

- **15 / 15 checks PASS**:
  - 9 static SEO/public endpoints (`robots.txt`, `sitemap.xml`, `og-image.png`, `404.html`, `site.webmanifest`, `apple-touch-icon.png`, `favicon-32.png`, `assets/profile/profile-photo.webp`, `assets/documents/CV-M-Fahri-Ramadhan.pdf`) → semua **HTTP 200**.
  - Production `robots` meta → `index,follow`.
  - Navigasi menampilkan **Contact** (bukan Whisper); **0** tautan `admin-demo` dan **0** banner demo.
  - Modal **Contact**: `Send Email` (`mailto:`), `Copy Email`, `Connect on LinkedIn`, `Visit GitHub`, tanpa klaim anonim.
  - `#/admin-demo` terblokir bersih di production.
  - Filter kategori dinamis (`Geospatial Analysis` = 1, `All` = 7).
  - Detail `Industrial Workforce & HR Management Database` (`5` mockup, badge `Concept Preview`, video YouTube, seluruh bagian studi kasus lengkap).
  - Gallery filter (`Industrial & City` = 2) dan reset `All` = 10.
  - Home production: `4` sertifikasi/pelatihan CV asli, `0` template, `5` pengalaman terverifikasi.
  - Settings production: tidak ada link `Demo Archive`; Light mode bersih.
  - Matriks responsif **10 viewport × 3 rute = 30 cek** (`320×568`, `360×800`, `375×812`, `390×844`, `414×896`, `768×1024`, `1024×768`, `1366×768`, `1440×900`, `1920×1080`) → **0 px horizontal overflow**.
  - Label tab aktif `"Projects"` pada mobile `320/360/390 px` → **tidak terpotong**.
  - `preview-public.html` dan `preview.html` via `file://` → **0 broken images**.
  - **Console / runtime errors**: **`0`**.
  - **Failed HTTP / asset requests**: **`0`**.

## Limitations

- **Lighthouse CLI** tidak tersedia di sistem lokal; tidak ada skor Lighthouse yang dilaporkan atau direka.
- **Audio fisik** diverifikasi secara analisis sinyal dan UI `Test Sound`; pemeriksaan speaker fisik dapat dilakukan langsung oleh pemilik melalui menu Settings.
- **Deployment GitHub Pages** tertahan oleh autentikasi GitHub (belum ada `gh` CLI, SSH key, maupun credential helper di lingkungan lokal ini). Repository lokal sudah diinisialisasi rapi di branch `main` dengan `.github/workflows/deploy.yml` siap push.
