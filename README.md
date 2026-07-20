# Kids Learning Portal

A multi-app kids learning website built with Next.js, TypeScript, Tailwind CSS, Supabase Auth, and Supabase PostgreSQL.

## Supabase Setup

1. Create a Supabase project at `https://supabase.com`.
2. In the Supabase Dashboard, open Project Settings -> API.
3. Copy the Project URL into `NEXT_PUBLIC_SUPABASE_URL`.
4. Copy the anon public key into `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

6. Restart the dev server:

```bash
npm run dev
```

Do not use placeholder values in `.env.local`. Parent signup will stay disabled until both Supabase values are present.

## Database

If the Child Profiles page shows `Could not find the table 'public.child_profiles' in the schema cache`, the Supabase database has not been set up yet.

If it shows `permission denied for table child_profiles`, the table exists but needs the grants and RLS policies below.

To create the child profile table:

1. Open the Supabase Dashboard.
2. Choose your project.
3. Go to SQL Editor.
4. Open `supabase/migrations/001_create_child_profiles.sql` from this project.
5. Paste the SQL into the Supabase SQL Editor.
6. Click Run.
7. Restart the local Next.js app:

```bash
npm run dev
```

That SQL creates `public.child_profiles`, grants access to authenticated users, and enables Row Level Security so each logged-in parent can only read, create, update, and delete their own child profiles.

To update the visible app catalog:

1. Open `supabase/migrations/002_update_app_catalog_food_fractions.sql`.
2. Paste the SQL into the Supabase SQL Editor.
3. Click Run.

That SQL hides Money Shop, Chess Kids, and Zoo Learning, then adds Food Fractions so progress can save against the `food-fractions` app id.

To add Emotion Faces Game to an existing Supabase database:

1. Open `supabase/migrations/003_add_emotion_faces_game.sql`.
2. Paste the SQL into the Supabase SQL Editor.
3. Click Run.

That SQL adds the `emotion-faces` app row so the portal can show the app and save progress against the Emotion Faces Game id.

To add Time Learning Clock to an existing Supabase database:

1. Open `supabase/migrations/004_add_time_learning_clock.sql`.
2. Paste the SQL into the Supabase SQL Editor.
3. Click Run.

That SQL adds the `time-learning-clock` app row so the portal can show the app and save progress against the Time Learning Clock id.

Full child profile SQL setup:

```sql
create table if not exists public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  birth_year integer,
  created_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete
on public.child_profiles
to authenticated;

grant select
on public.child_profiles
to anon;

alter table public.child_profiles enable row level security;

drop policy if exists "Parents can read their own child profiles" on public.child_profiles;
drop policy if exists "Parents can insert their own child profiles" on public.child_profiles;
drop policy if exists "Parents can update their own child profiles" on public.child_profiles;
drop policy if exists "Parents can delete their own child profiles" on public.child_profiles;

create policy "Parents can read their own child profiles"
on public.child_profiles
for select
to authenticated
using (auth.uid() = parent_id);

create policy "Parents can insert their own child profiles"
on public.child_profiles
for insert
to authenticated
with check (auth.uid() = parent_id);

create policy "Parents can update their own child profiles"
on public.child_profiles
for update
to authenticated
using (auth.uid() = parent_id)
with check (auth.uid() = parent_id);

create policy "Parents can delete their own child profiles"
on public.child_profiles
for delete
to authenticated
using (auth.uid() = parent_id);
```

For the full portal database, run the SQL in `supabase/schema.sql` from the Supabase SQL Editor. It creates:

- `users`
- `child_profiles`
- `apps`
- `user_app_progress`
- `sessions`

The schema enables Row Level Security so parents can only access their own child profiles, sessions, and progress.

## Local setup

1. Install dependencies

```bash
npm install
```

2. Create `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=your Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=your Supabase anon key
```

3. Run database SQL from Supabase SQL Editor if needed.

4. Start development server

```bash
npm run dev
```

Open `http://localhost:3000`.

## Vercel Deployment

1. Push the project to GitHub.
2. Import it in Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Environment Variables.
4. Deploy.
5. In Supabase Auth settings, add your deployed callback URL:

```text
https://your-vercel-domain.vercel.app/auth/callback
```
