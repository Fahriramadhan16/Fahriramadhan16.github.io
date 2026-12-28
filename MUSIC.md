# Music

Open `#/music`. The catalog is public and starts empty. A listener can search by title or artist, filter by genre, sort a local queue, seek, adjust volume, skip, and repeat a track. Playback starts on user action and ends when leaving the page. The next track follows the active filter and sort.

## Publish

1. Sign in with the existing Chat admin in this tab, or choose Login admin on Music. A regular visitor has no upload privileges.
2. Choose Tambah musik. Provide title, artist, genre and a playable MP3, M4A, OGG or WAV file (25 MiB maximum).
3. Only publish audio you have permission to share publicly. Review embedded metadata before uploading. The audio URL is public.
4. Choose Atur urutan when there are at least two tracks. Move by arrows or position number. Changes are saved to the shared playlist immediately. Other listeners can refresh the list.

## Deployment and QA

Apply `supabase/migrations/20261228000002_music.sql` once after the Chat migrations on a new Supabase project. It creates the fahri-music bucket and music_tracks table. The existing chat_is_admin() check is enforced in Storage and in the publication and ordering functions. No privileged key is used in the frontend. Do not reapply the creation migration to an already provisioned project.

Run npm run typecheck, npm test and npm run build. The optional tests/chat-inbox.pglite.mjs checks access control and ordering in memory. For tests/music.browser.mjs use Playwright with Chromium and serve dist on 127.0.0.1:4275. This test intercepts Supabase locally and uses a generated silent WAV. It never publishes test audio.
