# Panduan Kustomisasi (CUSTOMIZATION · v1.0.0)

Seluruh pengaturan utama berada di `src/config/site.ts` dan `src/data/`.

1. **Mengganti foto profil:** timpa `public/assets/profile/profile-photo.webp` (persegi ≥ 1000×1000 px, bersihkan EXIF). Jika file dihapus, monogram `FR` tampil otomatis. Untuk memperbarui OG image setelah mengganti foto, jalankan `python3 scripts/generate_brand_assets.py`.
2. **Mengganti CV PDF:** timpa `public/assets/documents/CV-M-Fahri-Ramadhan.pdf` (atau sesuaikan `profileConfig.cvPdfPath` & `cvFileName` di `src/config/site.ts`). Tombol **Preview CV** dan **Download CV** aktif otomatis bila file tersedia.
3. **Mengganti mockup/screenshot proyek:** letakkan file baru di `public/assets/mockups/` atau `public/images/`, daftarkan ke `scripts/media-manifest.json` pada array `"public"`, lalu perbarui `media[]` di `src/data/projects.ts`.
4. **Mengubah bio, tautan sosial, & SEO:** edit `siteConfig.seo` dan `profileConfig` di `src/config/site.ts` (serta meta statis di `index.html`).
5. **Mengatur animasi (Motion for React):** ubah parameter di `siteConfig.motion` (`pageDuration`, `navSpring`, `filterSpring`, `cardHoverY`, `staggerStep`, `modalDuration`).
6. **Mengatur audio:** ubah default di `siteConfig.sound` (`defaultEnabled`, `defaultVolume: 0.3`). Pengguna dapat mengatur mute, volume, **Test Sound**, dan **Reset** di menu **Settings**.
7. **Menambah proyek baru:** tambahkan objek `Project` baru di `src/data/projects.ts` dengan `slug` unik dan pastikan semua path `media[].src` terdaftar di `scripts/media-manifest.json`.
8. **Menghubungkan Supabase di masa mendatang:** implementasikan `WhisperRepository` baru di `src/services/whisper.ts`, isi `.env.local` hanya dengan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`, verifikasi RLS, lalu aktifkan `VITE_ENABLE_WHISPER=true`.
