# Strategi Whisper & Admin (WHISPER · v1.0.0)

Pada rilis produksi **v1.0.0** (GitHub Pages statis):
- `VITE_ENABLE_WHISPER=false` dan `VITE_ENABLE_ADMIN_DEMO=false`.
- Rute `#/admin-demo`, `src/pages/AdminDemoPage.tsx`, `src/components/WhisperModal.tsx`, `src/data/demo.ts`, dan `src/data/demoInbox.ts` **sepenuhnya dihapus oleh Rollup/Vite** dari bundle produksi (`dist/` dan `dist-public/`).
- Tombol navigasi utama menampilkan **Contact** (dialog langsung: `Send Email`, `Copy Email`, `Connect on LinkedIn`, `Visit GitHub`). Tidak ada klaim pengiriman anonim dan tidak ada simulasi sukses palsu di produksi.

Untuk pengembangan lokal selanjutnya (`npm run dev` atau `npm run build:review`):
- Seluruh alur Whisper mock & Admin Demo tetap tersimpan rapi di balik kontrak `WhisperRepository` (`src/services/whisper.ts`).
- Saat Supabase & repo `Fahriramadhan16/whisper` siap dihubungkan, implementasikan adapter Supabase baru, verifikasi Row Level Security (pengunjung anonim hanya boleh `INSERT`), terapkan rate limiting server-side, dan simpan hanya `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` (jangan pernah `service_role`) di `.env.local`.
