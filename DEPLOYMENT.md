# Deploying VibeRush

This guide takes you from a fresh clone to a production deployment on **Supabase + Vercel** in roughly 20 minutes.

---

## 1. Create the Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**.
2. Pick a strong database password and a region close to your users.
3. From **Project Settings → API**, note down:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose to the browser)

## 2. Run the migrations

Using the Supabase CLI (recommended):

```bash
npm install            # installs the supabase CLI as a dev dependency
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push   # applies 0001_schema, 0002_functions_triggers, 0003_rls_policies
```

Or paste each file from `supabase/migrations/` (in order) into the **SQL Editor** in the dashboard.

Optionally load demo data:

```bash
psql "$DATABASE_URL" -f supabase/seed.sql
```

> The schema enables the `postgis` and `pg_trgm` extensions — these are pre-installed on Supabase, no extra steps needed.

## 3. Create the storage buckets

In **Storage**, create three buckets:

| Bucket | Public | Used for |
|---|---|---|
| `avatars` | ✅ public | Profile and cover photos |
| `chat-media` | ✅ public | Images shared in chats |
| `verifications` | ❌ private | Verification selfies (admin-only reads) |

Suggested policies (SQL Editor):

```sql
-- Authenticated users manage files inside their own folder (path starts with their uid)
create policy "own avatar uploads" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "own chat media" on storage.objects for insert to authenticated
  with check (bucket_id = 'chat-media' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "own verification selfies" on storage.objects for insert to authenticated
  with check (bucket_id = 'verifications' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "public read avatars" on storage.objects for select using (bucket_id = 'avatars');
create policy "public read chat media" on storage.objects for select using (bucket_id = 'chat-media');
```

## 4. Configure auth

**Authentication → URL Configuration**
- Site URL: `https://your-domain.com` (use `http://localhost:3000` while developing)
- Redirect URLs: add `https://your-domain.com/auth/callback` and `http://localhost:3000/auth/callback`

**Email** — confirmations are on by default; customize the templates under **Authentication → Email Templates**.

**Google OAuth**
1. In [Google Cloud Console](https://console.cloud.google.com) create an OAuth 2.0 Client ID (type: Web application).
2. Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`.
3. In Supabase **Authentication → Providers → Google**, paste the Client ID + Secret and enable.

## 5. Enable Realtime

Chat depends on Postgres Changes. In **Database → Replication**, add the `messages` and `conversation_participants` tables to the `supabase_realtime` publication, or run:

```sql
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.conversation_participants;
```

## 6. Schedule event reminders (optional)

The `send_event_reminders()` function notifies attendees ~3 hours before doors. Schedule it with `pg_cron` (Database → Extensions → enable `pg_cron`):

```sql
select cron.schedule('event-reminders', '*/15 * * * *', $$select public.send_event_reminders()$$);
```

## 7. Deploy to Vercel

1. Push the repo to GitHub and import it at [vercel.com/new](https://vercel.com/new). Next.js is auto-detected.
2. Set environment variables (Production + Preview):

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>
NEXT_PUBLIC_APP_URL=https://your-domain.com
NEXT_PUBLIC_DEMO_MODE=false
```

3. Deploy. Then update the Supabase Site URL/redirects (step 4) to the final domain.

## 8. Make yourself an admin

```sql
update public.profiles set is_admin = true where username = 'your_username';
```

The **Admin** link appears in the sidebar and `/admin` unlocks.

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Two modes:
- **Demo mode** (`NEXT_PUBLIC_DEMO_MODE=true`, the default in `.env.example`) — full UI on mock data, no Supabase required.
- **Connected mode** — set the Supabase vars and flip `NEXT_PUBLIC_DEMO_MODE=false`.

## Troubleshooting

| Symptom | Fix |
|---|---|
| OAuth redirect loops back to login | Redirect URL missing in Supabase URL Configuration, or `NEXT_PUBLIC_APP_URL` mismatch |
| Messages don't appear live | `messages` table not in the `supabase_realtime` publication (step 5) |
| "new row violates row-level security" | The user isn't a participant of that conversation/group — check `0003_rls_policies.sql` was applied |
| Signup fails with a check-constraint error | The birth date is under 21 — this is the intended hard age gate |
| Discovery feed is empty | No other onboarded profiles within the distance/age prefs; load `seed.sql` or widen filters |
