-- Public lyrics are distinct from track metadata and fetched only for the active track.
create table public.music_lyrics (
  track_id uuid primary key references public.music_tracks(id) on delete cascade,
  lrc text not null check (char_length(btrim(lrc)) between 1 and 50000)
);
alter table public.music_lyrics enable row level security;
revoke all on public.music_lyrics from public,anon,authenticated;
grant select on public.music_lyrics to anon,authenticated;
grant insert, update(lrc,track_id), delete on public.music_lyrics to authenticated;
create policy lyrics_listen on public.music_lyrics for select to anon,authenticated using (true);
create policy lyrics_add on public.music_lyrics for insert to authenticated
  with check (public.chat_is_admin());
create policy lyrics_edit on public.music_lyrics for update to authenticated
  using (public.chat_is_admin()) with check (public.chat_is_admin());
create policy lyrics_clear on public.music_lyrics for delete to authenticated
  using (public.chat_is_admin());
