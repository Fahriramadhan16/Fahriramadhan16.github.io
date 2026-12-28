-- A verified visitor may send before their optional profile has been written.
-- Preserve the admin guard, existing grants and the original RPC return type.
create or replace function public.chat_inbox() returns table (
  conversation_id uuid, visitor_id uuid, visitor_username text,
  visitor_display_name text, visitor_avatar_initial text, visitor_avatar_color text,
  last_activity_at timestamptz, unread_count bigint, preview text
) language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.chat_is_admin() then
    raise exception 'Admin access required';
  end if;
  return query
  select c.id, c.visitor_id,
    coalesce(p.username, 'visitor_' || left(c.id::text, 8)),
    coalesce(p.display_name, 'Pengunjung ' || upper(left(c.id::text, 8))),
    coalesce(p.avatar_initial, 'P'), coalesce(p.avatar_color, '#046ab0'),
    c.last_activity_at,
    (select count(*) from public.chat_messages m
      where m.conversation_id = c.id and m.sender_id = c.visitor_id
        and not exists (
          select 1 from public.chat_reads r
          join public.chat_messages read_m on read_m.id = r.last_read_message_id
          where r.user_id = auth.uid() and r.conversation_id = c.id
            and (read_m.created_at, read_m.id) >= (m.created_at, m.id)
        )),
    (select m.body from public.chat_messages m where m.conversation_id = c.id
      order by m.created_at desc, m.id desc limit 1)
  from public.chat_conversations c
  left join public.chat_profiles p on p.user_id = c.visitor_id
  where exists (select 1 from public.chat_messages msg where msg.conversation_id = c.id)
  order by c.last_activity_at desc, c.id;
end;
$$;
