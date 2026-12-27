create extension if not exists pgcrypto;

create table public.chat_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  username_normalized text not null unique,
  display_name text not null,
  avatar_initial text not null default 'U',
  avatar_color text not null default '#046ab0',
  updated_at timestamptz not null default now(),
  constraint chat_username_format check (username_normalized ~ '^[a-z0-9_]{3,24}$'),
  constraint chat_display_name_limit check (char_length(display_name) between 1 and 50)
);

create table public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null unique references auth.users(id) on delete cascade,
  last_activity_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete restrict,
  client_message_id uuid not null,
  body text not null,
  created_at timestamptz not null default now(),
  unique (sender_id, client_message_id),
  constraint chat_message_length check (char_length(btrim(body)) between 1 and 2000)
);

create index chat_messages_room_created_idx
  on public.chat_messages(conversation_id, created_at desc, id desc);

create table public.chat_reads (
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  last_read_message_id uuid references public.chat_messages(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (user_id, conversation_id)
);

create table public.chat_admins (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);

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
      and lower(u.email) like '%@gmail.com'
  );
$$;

create or replace function public.chat_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.chat_is_verified() and exists (
    select 1 from public.chat_admins a where a.user_id = auth.uid()
  );
$$;

create or replace function public.chat_my_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.chat_is_admin() then 'admin'
              when public.chat_is_verified() then 'visitor'
              else 'none' end;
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

create or replace function public.chat_send_message(
  p_conversation_id uuid,
  p_client_message_id uuid,
  p_body text
)
returns public.chat_messages
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved public.chat_messages;
  room_owner uuid;
begin
  if not public.chat_is_verified() then raise exception 'Chat access requires verification'; end if;
  if char_length(btrim(coalesce(p_body, ''))) not between 1 and 2000 then
    raise exception 'Message must contain 1 to 2000 characters';
  end if;

  select c.visitor_id into room_owner
  from public.chat_conversations c
  where c.id = p_conversation_id;
  if room_owner is null then raise exception 'Conversation not found'; end if;
  if not public.chat_is_admin() and room_owner <> auth.uid() then
    raise exception 'Not authorized for this conversation';
  end if;
  if public.chat_is_admin() and room_owner = auth.uid() then
    raise exception 'Admin cannot send to a conversation owned by admin';
  end if;

  select m.* into saved
  from public.chat_messages m
  where m.sender_id = auth.uid()
    and m.client_message_id = p_client_message_id;
  if found then
    if saved.conversation_id <> p_conversation_id or saved.body <> btrim(p_body) then
      raise exception 'Client message id is already used with different data';
    end if;
    return saved;
  end if;

  insert into public.chat_messages(conversation_id, sender_id, client_message_id, body)
  values (p_conversation_id, auth.uid(), p_client_message_id, btrim(p_body))
  returning * into saved;
  update public.chat_conversations
  set last_activity_at = now()
  where id = p_conversation_id;
  return saved;
end;
$$;

alter table public.chat_profiles enable row level security;
alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_reads enable row level security;
alter table public.chat_admins enable row level security;

create policy chat_profile_self_select on public.chat_profiles
  for select to authenticated
  using (public.chat_is_verified() and user_id = auth.uid());

create policy chat_profile_self_update on public.chat_profiles
  for update to authenticated
  using (public.chat_is_verified() and user_id = auth.uid())
  with check (public.chat_is_verified() and user_id = auth.uid());

create policy chat_conversation_access on public.chat_conversations
  for select to authenticated
  using (
    public.chat_is_verified()
    and (public.chat_is_admin() or visitor_id = auth.uid())
  );

create policy chat_message_access on public.chat_messages
  for select to authenticated
  using (
    public.chat_is_verified()
    and exists (
      select 1 from public.chat_conversations c
      where c.id = conversation_id
        and (public.chat_is_admin() or c.visitor_id = auth.uid())
    )
  );

create policy chat_reads_self on public.chat_reads
  for select to authenticated
  using (public.chat_is_verified() and user_id = auth.uid())
  ;

revoke all on table public.chat_profiles from anon, authenticated;
revoke all on table public.chat_conversations from anon, authenticated;
revoke all on table public.chat_messages from anon, authenticated;
revoke all on table public.chat_reads from anon, authenticated;
revoke all on table public.chat_admins from anon, authenticated;

grant select on table public.chat_profiles to authenticated;
grant select on table public.chat_conversations to authenticated;
grant select on table public.chat_messages to authenticated;
grant execute on function public.chat_my_role() to authenticated;
grant execute on function public.chat_open_conversation() to authenticated;
grant execute on function public.chat_send_message(uuid, uuid, text) to authenticated;
grant execute on function public.chat_is_verified() to authenticated;
grant execute on function public.chat_is_admin() to authenticated;

alter publication supabase_realtime add table public.chat_messages, public.chat_conversations;
