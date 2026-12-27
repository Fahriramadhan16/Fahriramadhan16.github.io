create table if not exists public.chat_rate_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_started_at timestamptz not null default now(),
  sent_count integer not null default 0
);

alter table public.chat_rate_limits enable row level security;
revoke all on table public.chat_rate_limits from anon, authenticated;

create or replace function public.chat_complete_profile(
  p_username text,
  p_display_name text default null,
  p_avatar_color text default '#046ab0'
) returns public.chat_profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized text;
  safe_name text;
  safe_color text;
  result public.chat_profiles;
begin
  if not public.chat_is_verified() then
    raise exception 'Chat profile requires a verified Gmail account';
  end if;

  normalized := lower(trim(coalesce(p_username, '')));
  if normalized !~ '^[a-z0-9_]{3,24}$' then
    raise exception 'Invalid username';
  end if;
  if normalized in ('admin', 'administrator', 'fahri', 'fahristudio', 'owner', 'system', 'moderator', 'support') then
    raise exception 'Reserved username';
  end if;
  if exists (
    select 1 from public.chat_profiles p
    where p.username_normalized = normalized and p.user_id <> auth.uid()
  ) then
    raise exception 'Username already in use';
  end if;

  safe_name := btrim(coalesce(nullif(p_display_name, ''), normalized));
  if char_length(safe_name) > 50 then raise exception 'Display name is too long'; end if;
  if lower(safe_name) in ('admin', 'administrator', 'fahri', 'fahri ramadhan', 'm. fahri ramadhan', 'fahri studio', 'owner', 'system', 'moderator', 'support') then
    raise exception 'Reserved display name';
  end if;
  safe_color := case
    when coalesce(p_avatar_color, '') ~ '^#[0-9A-Fa-f]{6}$' then p_avatar_color
    else '#046ab0'
  end;

  insert into public.chat_profiles(
    user_id, username, username_normalized, display_name, avatar_initial, avatar_color
  )
  values (
    auth.uid(), normalized, normalized, safe_name,
    upper(substr(safe_name, 1, 1)), safe_color
  )
  on conflict (user_id) do update set
    username = excluded.username,
    username_normalized = excluded.username_normalized,
    display_name = excluded.display_name,
    avatar_initial = excluded.avatar_initial,
    avatar_color = excluded.avatar_color,
    updated_at = now()
  returning * into result;
  return result;
end;
$$;

create or replace function public.chat_profile_self()
returns public.chat_profiles
language sql
stable
security definer
set search_path = ''
as $$
  select p.*
  from public.chat_profiles p
  where p.user_id = auth.uid()
    and public.chat_is_verified();
$$;

create or replace function public.chat_inbox()
returns table (
  conversation_id uuid,
  visitor_id uuid,
  visitor_username text,
  visitor_display_name text,
  visitor_avatar_initial text,
  visitor_avatar_color text,
  last_activity_at timestamptz,
  unread_count bigint,
  preview text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.chat_is_admin() then
    raise exception 'Admin access required';
  end if;

  return query
  select
    c.id,
    c.visitor_id,
    p.username,
    p.display_name,
    p.avatar_initial,
    p.avatar_color,
    c.last_activity_at,
    coalesce((
      select count(*)
      from public.chat_messages m
      where m.conversation_id = c.id and m.sender_id = c.visitor_id
        and not exists (
          select 1
          from public.chat_reads r
          join public.chat_messages read_m on read_m.id = r.last_read_message_id
          where r.user_id = auth.uid()
            and r.conversation_id = c.id
            and (read_m.created_at, read_m.id) >= (m.created_at, m.id)
        )
    ), 0),
    (
      select m.body
      from public.chat_messages m
      where m.conversation_id = c.id
      order by m.created_at desc, m.id desc
      limit 1
    )
  from public.chat_conversations c
  join public.chat_profiles p on p.user_id = c.visitor_id
  order by c.last_activity_at desc;
end;
$$;

create or replace function public.chat_mark_read(
  p_conversation_id uuid,
  p_message_id uuid
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  room_owner uuid;
  message_room uuid;
  candidate_created_at timestamptz;
  current_created_at timestamptz;
begin
  if not public.chat_is_verified() then raise exception 'Chat access requires verification'; end if;
  select c.visitor_id into room_owner
  from public.chat_conversations c
  where c.id = p_conversation_id;
  if room_owner is null then raise exception 'Conversation not found'; end if;
  if not public.chat_is_admin() and room_owner <> auth.uid() then
    raise exception 'Not authorized for this conversation';
  end if;
  select m.conversation_id into message_room
  from public.chat_messages m
  where m.id = p_message_id;
  if message_room <> p_conversation_id then raise exception 'Message is not in this conversation'; end if;

  select m.created_at into candidate_created_at
  from public.chat_messages m where m.id = p_message_id;
  select read_m.created_at into current_created_at
  from public.chat_reads r
  join public.chat_messages read_m on read_m.id = r.last_read_message_id
  where r.user_id = auth.uid() and r.conversation_id = p_conversation_id;

  insert into public.chat_reads(user_id, conversation_id, last_read_message_id)
  values (auth.uid(), p_conversation_id, p_message_id)
  on conflict (user_id, conversation_id) do update set
    last_read_message_id = case
      when current_created_at is not null and current_created_at > candidate_created_at
        then public.chat_reads.last_read_message_id
      when current_created_at = candidate_created_at
        then public.chat_reads.last_read_message_id
      else excluded.last_read_message_id
    end,
    updated_at = now();
end;
$$;

create or replace function public.chat_send_message(
  p_conversation_id uuid,
  p_client_message_id uuid,
  p_body text
) returns public.chat_messages
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved public.chat_messages;
  room_owner uuid;
  room_id uuid;
  rate_row public.chat_rate_limits%rowtype;
begin
  if not public.chat_is_verified() then raise exception 'Chat access requires verification'; end if;
  if char_length(btrim(coalesce(p_body, ''))) not between 1 and 2000 then
    raise exception 'Message must contain 1 to 2000 characters';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 0));

  if public.chat_is_admin() then
    if p_conversation_id is null then raise exception 'Admin must select a conversation'; end if;
    select c.visitor_id into room_owner
    from public.chat_conversations c
    where c.id = p_conversation_id
    for update;
    if room_owner is null then raise exception 'Conversation not found'; end if;
    if room_owner = auth.uid() then
      raise exception 'Admin cannot send to a conversation owned by admin';
    end if;
    room_id := p_conversation_id;
  else
    if p_conversation_id is null then
      insert into public.chat_conversations(visitor_id)
      values (auth.uid())
      on conflict (visitor_id) do update set visitor_id = excluded.visitor_id
      returning id into room_id;
    else
      select c.id, c.visitor_id into room_id, room_owner
      from public.chat_conversations c
      where c.id = p_conversation_id
      for update;
      if room_owner is distinct from auth.uid() then
        raise exception 'Not authorized for this conversation';
      end if;
    end if;
  end if;

  select m.* into saved
  from public.chat_messages m
  where m.sender_id = auth.uid()
    and m.client_message_id = p_client_message_id;
  if found then
    if saved.conversation_id <> room_id or saved.body <> btrim(p_body) then
      raise exception 'Client message id is already used with different data';
    end if;
    return saved;
  end if;

  select * into rate_row
  from public.chat_rate_limits
  where user_id = auth.uid()
  for update;
  if not found then
    insert into public.chat_rate_limits(user_id, window_started_at, sent_count)
    values (auth.uid(), now(), 1);
  elsif rate_row.window_started_at < now() - interval '10 seconds' then
    update public.chat_rate_limits
    set window_started_at = now(), sent_count = 1
    where user_id = auth.uid();
  elsif rate_row.sent_count >= 10 then
    raise exception 'Sending too quickly';
  else
    update public.chat_rate_limits
    set sent_count = sent_count + 1
    where user_id = auth.uid();
  end if;

  insert into public.chat_messages(conversation_id, sender_id, client_message_id, body)
  values (room_id, auth.uid(), p_client_message_id, btrim(p_body))
  returning * into saved;
  update public.chat_conversations
  set last_activity_at = now()
  where id = room_id;
  return saved;
end;
$$;

create or replace function public.chat_open_conversation()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  room_id uuid;
begin
  if not public.chat_is_verified() then raise exception 'Chat access requires a verified Gmail account'; end if;
  if public.chat_is_admin() then raise exception 'Admin must select an existing conversation'; end if;
  select c.id into room_id
  from public.chat_conversations c
  where c.visitor_id = auth.uid();
  return room_id;
end;
$$;

create or replace function public.chat_is_verified()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    where u.id = auth.uid()
      and u.email_confirmed_at is not null
      and not u.is_anonymous
      and u.raw_app_meta_data->>'provider' = 'email'
      and lower(u.email) ~ '@gmail\.com$'
  );
$$;

grant execute on function public.chat_complete_profile(text, text, text) to authenticated;
grant execute on function public.chat_profile_self() to authenticated;
grant execute on function public.chat_inbox() to authenticated;
grant execute on function public.chat_mark_read(uuid, uuid) to authenticated;

create or replace function public.chat_before_user_created(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  email_address text := lower(btrim(coalesce(event->'user'->>'email', '')));
begin
  if email_address !~ '^[^@]+@gmail\.com$'
    or coalesce(event->'user'->'app_metadata'->>'provider', '') <> 'email'
    or coalesce((event->'user'->>'is_anonymous')::boolean, true) then
    return jsonb_build_object(
      'error',
      jsonb_build_object(
        'http_code', 400,
        'message', 'Registration requires an address with the exact gmail.com domain.'
      )
    );
  end if;
  return '{}'::jsonb;
end;
$$;

revoke all on function public.chat_is_verified() from public, anon, authenticated;
revoke all on function public.chat_is_admin() from public, anon, authenticated;
revoke all on function public.chat_my_role() from public, anon, authenticated;
revoke all on function public.chat_open_conversation() from public, anon, authenticated;
revoke all on function public.chat_send_message(uuid, uuid, text) from public, anon, authenticated;
revoke all on function public.chat_complete_profile(text, text, text) from public, anon, authenticated;
revoke all on function public.chat_profile_self() from public, anon, authenticated;
revoke all on function public.chat_inbox() from public, anon, authenticated;
revoke all on function public.chat_mark_read(uuid, uuid) from public, anon, authenticated;
revoke all on function public.chat_before_user_created(jsonb) from public, anon, authenticated;

grant execute on function public.chat_is_verified() to authenticated;
grant execute on function public.chat_is_admin() to authenticated;
grant execute on function public.chat_my_role() to authenticated;
grant execute on function public.chat_open_conversation() to authenticated;
grant execute on function public.chat_send_message(uuid, uuid, text) to authenticated;
grant execute on function public.chat_complete_profile(text, text, text) to authenticated;
grant execute on function public.chat_profile_self() to authenticated;
grant execute on function public.chat_inbox() to authenticated;
grant execute on function public.chat_mark_read(uuid, uuid) to authenticated;
grant usage on schema public to supabase_auth_admin;
grant execute on function public.chat_before_user_created(jsonb) to supabase_auth_admin;
