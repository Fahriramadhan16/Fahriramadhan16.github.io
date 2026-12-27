# Deployment Guide · GitHub Pages (v1.0.0)

## Target Repository

Hasil pemeriksaan public GitHub API untuk akun **`Fahriramadhan16`** (27 Desember 2026):
- `https://fahriramadhan16.github.io/` → **404 (tersedia, belum dipakai proyek lain)**
- `https://fahriramadhan16.github.io/portfolio/` → **404 (tersedia)**
- Repository existing (`aboutme`, `employee-management`, `CRUD_LARAVEL`, `kartu-musik`, `my-mine`, `punyasuci`, dll.) **tidak disentuh**.

**Rekomendasi utama:** buat repository publik baru bernama **`Fahriramadhan16.github.io`** sehingga URL utama menjadi:

> **https://fahriramadhan16.github.io/**

Konfigurasi default `npm run build` dan `.github/workflows/deploy.yml` sudah menggunakan `VITE_BASE_PATH=/` yang cocok langsung dengan `Fahriramadhan16.github.io`.

*(Jika nantinya memilih nama repository `portfolio`, cukup ubah `VITE_BASE_PATH: '/portfolio/'` di `.github/workflows/deploy.yml`, perbarui URL canonical/OG/sitemap/robots di `index.html`, `public/robots.txt`, `public/sitemap.xml`, dan `src/config/site.ts`.)*

## Langkah Deployment (setelah login GitHub resmi)

1. **Buat repository kosong** bernama **`Fahriramadhan16.github.io`** (Visibility: **Public**, tanpa README/gitignore tambahan) di https://github.com/new.
2. **Aktifkan GitHub Pages** di repository: **Settings → Pages → Build and deployment → Source: `GitHub Actions`**.
3. **Autentikasi Git resmi** di laptop Anda (pilih salah satu):
   - GitHub CLI: `gh auth login` (ikuti instruksi browser), **atau**
   - SSH key baru yang ditambahkan ke GitHub Settings → SSH and GPG keys, **atau**
   - Git Credential Manager.
4. **Inisialisasi, commit, dan push dari folder proyek:**
   ```bash
   cd /home/fahriramadhan16/Documents/CODING/Fahri-Whisper-TypeScript-v0.1.0/fahri-studio
   git init -b main
   git add .
   git status  # Pastikan tidak ada node_modules, .env, atau private-input/
   git commit -m "feat: release professional portfolio v1.0.0"
   git remote add origin https://github.com/Fahriramadhan16/Fahriramadhan16.github.io.git
   git push -u origin main
   ```
5. **Tunggu GitHub Actions selesai** di tab **Actions → Deploy Portfolio to GitHub Pages**.
6. **Verifikasi URL live:**
   - https://fahriramadhan16.github.io/
   - https://fahriramadhan16.github.io/assets/documents/CV-M-Fahri-Ramadhan.pdf
   - https://fahriramadhan16.github.io/og-image.png
   - https://fahriramadhan16.github.io/robots.txt
   - https://fahriramadhan16.github.io/sitemap.xml

## Feature Flags Produksi

| Variabel | Default `build` (Produksi) | Default `build:review` (Lokal) |
| --- | --- | --- |
| `VITE_APP_MODE` | `production` | `review` |
| `VITE_ENABLE_ADMIN_DEMO` | `false` | `true` |
| `VITE_ENABLE_WHISPER` | `false` | `true` |
| `VITE_ENABLE_SOUND` | `true` | `true` |
| `VITE_BASE_PATH` | `/` | `./` |
| `robots` meta | `index,follow` | `noindex,nofollow` |

## Verifikasi Pasca-Deployment

- Pastikan HTTPS aktif dan tidak ada blank page / asset 404.
- Pastikan tombol **Preview CV** & **Download CV** membuka PDF asli tanpa error.
- Pastikan `#/admin-demo` menampilkan katalog proyek biasa (bukan halaman admin).
- Pastikan preview link di LinkedIn Post Inspector / WhatsApp menampilkan `og-image.png` (`1200×630`).
