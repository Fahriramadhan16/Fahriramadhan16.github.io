-- Run only after the Fahri account has successfully registered and verified Gmail.
-- Replace the placeholder once, then run this statement manually in the Supabase SQL Editor.
insert into public.chat_admins (singleton, user_id)
select true, u.id
from auth.users u
where u.id = '00000000-0000-4000-8000-000000000000'
  and u.email_confirmed_at is not null
  and lower(u.email) ~ '@gmail\.com$'
on conflict do nothing;

-- Verify exactly one account is designated as Chat admin.
select a.user_id, u.email, u.email_confirmed_at
from public.chat_admins a
join auth.users u on u.id = a.user_id;
