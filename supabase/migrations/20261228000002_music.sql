-- Only administrator-published audio is intended for this public bucket.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('fahri-music','fahri-music',true,26214400,
  array['audio/mpeg','audio/mp4','audio/ogg','audio/wav']);

create table public.music_tracks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 100),
  artist text not null check (char_length(artist) between 1 and 80),
  genre text not null check (char_length(genre) between 1 and 36),
  object_name text not null unique check (object_name ~ '^[0-9a-f-]{36}[.](mp3|m4a|ogg|wav)$'),
  seconds integer not null check (seconds between 1 and 86400),
  position integer not null unique deferrable initially deferred,
  created_at timestamptz not null default now()
);
alter table public.music_tracks enable row level security;
revoke all on public.music_tracks from public,anon,authenticated;
grant select on public.music_tracks to anon,authenticated;
create policy music_list on public.music_tracks for select to anon,authenticated using (true);

create policy music_upload on storage.objects for insert to authenticated with check (
  bucket_id='fahri-music' and public.chat_is_admin()
  and name ~ '^[0-9a-f-]{36}[.](mp3|m4a|ogg|wav)$'
);
create policy music_inspect on storage.objects for select to authenticated
  using (bucket_id='fahri-music' and public.chat_is_admin());
create policy music_cleanup on storage.objects for delete to authenticated using (
  bucket_id='fahri-music' and public.chat_is_admin()
  and not exists(select 1 from public.music_tracks t where t.object_name=objects.name)
);

create function public.music_publish(p_title text,p_artist text,p_genre text,p_name text,p_seconds integer)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if public.chat_is_admin() is not true then
    raise exception 'Admin required' using errcode='42501';
  end if;
  lock table public.music_tracks in share row exclusive mode;
  if not exists(select 1 from storage.objects where bucket_id='fahri-music' and name=p_name)
    then raise exception 'Audio missing'; end if;
  insert into public.music_tracks(title,artist,genre,object_name,seconds,position)
    select btrim(p_title),btrim(p_artist),btrim(p_genre),p_name,p_seconds,coalesce(max(position),0)+1
      from public.music_tracks returning id into result;
  return result;
end;
$$;

create function public.music_move(p_track uuid,p_target integer)
returns void language plpgsql security definer set search_path='' as $$
declare origin integer;
begin
  if public.chat_is_admin() is not true then
    raise exception 'Admin required' using errcode='42501';
  end if;
  lock table public.music_tracks in share row exclusive mode;
  select position into origin from public.music_tracks where id=p_track;
  if origin is null or p_target is null or p_target<1 or p_target>(select count(*) from public.music_tracks)
    then raise exception 'Invalid position'; end if;
  update public.music_tracks set position=case
    when id=p_track then p_target
    when origin<p_target then position-1 else position+1 end
  where position between least(origin,p_target) and greatest(origin,p_target);
end;
$$;
revoke all on function public.music_publish(text,text,text,text,integer), public.music_move(uuid,integer)
  from public,anon,authenticated;
grant execute on function public.music_publish(text,text,text,text,integer), public.music_move(uuid,integer)
  to authenticated;
