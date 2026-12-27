# Chat

Chat is an isolated Supabase feature. It is disabled from the backend when environment variables are absent.

## Frontend configuration

The staging project name is `fahri-chat-staging`.

Set only public publishable values:

```env
VITE_ENABLE_CHAT=true
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_KEY
```

Never put a service role key, database password, SMTP password, or admin password in `VITE_*`.

## Supabase setup

1. Create a dedicated Supabase project.
2. Enable email/password auth and email confirmation.
3. Configure a custom SMTP sender and Confirm signup template containing `{{ .Token }}`.
4. Set OTP length to six digits and configure password/rate limits consistently.
5. Apply `supabase/migrations/20261227000000_create_chat.sql` with the Supabase CLI or SQL editor.
6. Add a Before User Created auth hook that requires exact `gmail.com`, not subdomains or provider lookups.
7. Set the verified Fahri UID only after a real visitor registration succeeds. Use
   `supabase/admin/assign_admin.sql`, replace the placeholder UUID, and verify the
   result. No account is automatically admin.

The first registered account is never automatically admin.

## Security and rollout

- RLS is default deny and all direct writes use protected RPC functions.
- Visitors receive only their own room; admin receives existing rooms through server role checks.
- Realtime publication is limited to chat messages and conversations.
- Verify isolation with two normal user sessions and a separate verified admin session.
- Stop rollout if Gmail signup, SMTP delivery, or RLS tests are not verified.
