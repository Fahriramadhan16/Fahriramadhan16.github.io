-- Replace the contents, keeping the row for ordering, retries and read cursors.
alter table public.chat_messages add column if not exists deleted_at timestamptz;

create or replace function public.chat_remove_own(p_message_id uuid)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare stamp timestamptz;
begin
  if public.chat_is_verified() is not true then
    raise exception 'Access denied' using errcode = '42501';
  end if;
  update public.chat_messages m
    set deleted_at = coalesce(m.deleted_at, now()), body = 'Pesan dihapus'
    where m.id = p_message_id and m.sender_id = auth.uid()
      and exists (select 1 from public.chat_conversations c
        where c.id = m.conversation_id and
          (c.visitor_id = auth.uid() or public.chat_is_admin()))
    returning m.deleted_at into stamp;
  if stamp is null then
    raise exception 'Message unavailable' using errcode = '42501';
  end if;
  return stamp;
end;
$$;

-- Return the peer's public handle and read cursor only inside the caller's room.
create or replace function public.chat_peer_state(p_conversation_id uuid)
returns table (peer_username text, read_at timestamptz, read_id uuid)
language sql stable security definer set search_path = '' as $$
  select p.username, m.created_at, m.id
  from public.chat_conversations c
  join public.chat_admins a on a.singleton
  left join public.chat_profiles p on p.user_id =
    case when auth.uid() = a.user_id then c.visitor_id else a.user_id end
  left join public.chat_reads r on r.conversation_id = c.id and r.user_id =
    case when auth.uid() = a.user_id then c.visitor_id else a.user_id end
    and r.user_id <> auth.uid()
  left join public.chat_messages m on m.conversation_id = c.id and m.id = r.last_read_message_id
  where c.id = p_conversation_id and public.chat_is_verified()
    and auth.uid() in (c.visitor_id, a.user_id);
$$;
revoke all on function public.chat_remove_own(uuid), public.chat_peer_state(uuid) from public, anon;
grant execute on function public.chat_remove_own(uuid), public.chat_peer_state(uuid) to authenticated;
