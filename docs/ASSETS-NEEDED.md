# Status Aset (ASSETS-NEEDED)

| Aset | Lokasi Target | Status v0.3.0 | Catatan |
| --- | --- | --- | --- |
| Foto profil pribadi | `public/assets/profile/profile-photo.webp` | **Terpasang (1000×1000 WebP, EXIF dihapus)** | Otomatis fallback ke monogram **FR** bila file dihapus atau gagal dimuat |
| CV PDF terbaru | `public/assets/documents/CV-M-Fahri-Ramadhan.pdf` | **Terpasang (dari unggahan CV Fahri)** | Tombol **Preview CV** & **Download CV** aktif otomatis. Catatan privasi: file unggahan saat ini masih memuat nomor telepon — harap tinjau sebelum deploy publik |
| Mockup 7 proyek | `public/assets/mockups/*.svg` | **30 mockup SVG 1200×675 lengkap** | Representasi ilustratif/sintetis; dapat diganti kapan saja lewat `src/data/projects.ts` |
| Gallery (10 item) | `public/images/photo-1..8.webp` + `public/assets/gallery/*.svg` | **10 visual ilustratif lengkap** | Tidak diklaim sebagai dokumentasi kegiatan pribadi |
| Sertifikasi | `src/data/experience.ts` | **4 entri CV asli terpasang** | Credential ID & URL verifikasi sengaja dikosongkan sampai tersedia |
| Repo Whisper / Supabase | Konfigurasi lokal terpisah | **Menunggu (simulasi mock aktif)** | Tidak ada kredensial atau database produksi yang disentuh |
