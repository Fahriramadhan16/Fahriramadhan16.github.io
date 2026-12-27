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

## SQL Editor migration order

The CLI cannot apply a migration without an authenticated Supabase access token.
For staging, open `SQL Editor` in project `fahri-chat-staging` and run these files in
order:

1. `supabase/migrations/20261227000000_create_chat.sql`
2. `supabase/migrations/20261227000001_chat_hardening.sql`

Do not run `supabase/admin/assign_admin.sql` until a verified visitor account exists.
Stop if either migration reports an error and do not proceed to admin assignment.

## Official CLI authentication and staging migration

Run these commands in the user's terminal:

```bash
npx supabase login
npx supabase link --project-ref titayjksfjqsvrkieqqg
npx supabase db push
```

`db push` applies only versioned SQL migrations and does not assign an admin.
If the CLI is preferred for remote verification, stop and review its proposed migration
plan before approving it.

## Dashboard Auth configuration

In `Authentication -> Providers -> Email`:

- Enable Email provider.
- Enable Confirm email.
- Set the password minimum to at least 12 characters.
- Set OTP length to 6 digits if exposed by the project settings.

In `Authentication -> URL Configuration`:

- Set Site URL to the local review URL or the final public portfolio URL.
- Add the exact local review and production redirect URLs.

In `Authentication -> Email Templates -> Confirm signup`:

- Use the six-digit `{{ .Token }}` template variable.
- Configure custom SMTP before real Gmail delivery testing.

In `Authentication -> Hooks -> Before User Created`, select the existing Postgres
function `public.chat_before_user_created(jsonb)`. It accepts exact `gmail.com`
addresses only when the provider is `email` and the user is not anonymous. Do not
hardcode the owner email or assign a role in frontend metadata.

The first registered account is never automatically admin.

## Security and rollout

- RLS is default deny and all direct writes use protected RPC functions.
- Visitors receive only their own room; admin receives existing rooms through server role checks.
- Realtime publication is limited to chat messages and conversations.
- Verify isolation with two normal user sessions and a separate verified admin session.
- Stop rollout if Gmail signup, SMTP delivery, or RLS tests are not verified.
