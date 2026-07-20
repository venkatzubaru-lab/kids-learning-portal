create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text not null default 'Parent',
  role text not null default 'parent' check (role = 'parent'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  birth_year integer,
  created_at timestamptz not null default now()
);

create table if not exists public.apps (
  id text primary key,
  slug text not null unique,
  name text not null,
  short_name text not null,
  description text not null,
  category text not null,
  icon text not null,
  accent text not null,
  gradient text not null,
  session_length integer not null default 8,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_app_progress (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.users(id) on delete cascade,
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  app_id text not null references public.apps(id) on delete cascade,
  scores jsonb not null default '[]'::jsonb,
  best_score integer not null default 0,
  total_score integer not null default 0,
  stars integer not null default 0,
  current_streak integer not null default 0,
  best_streak integer not null default 0,
  unlocked_rewards text[] not null default '{}',
  completed_sessions integer not null default 0,
  last_played_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (child_id, app_id)
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.users(id) on delete cascade,
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  app_id text not null references public.apps(id) on delete cascade,
  score integer not null default 0,
  stars integer not null default 0,
  streak integer not null default 0,
  rewards_unlocked text[] not null default '{}',
  duration_seconds integer not null default 0,
  questions_correct integer not null default 0,
  questions_attempted integer not null default 0,
  completed_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_users_updated_at on public.users;
create trigger set_users_updated_at
before update on public.users
for each row execute function public.set_updated_at();

drop trigger if exists set_child_profiles_updated_at on public.child_profiles;

drop trigger if exists set_apps_updated_at on public.apps;
create trigger set_apps_updated_at
before update on public.apps
for each row execute function public.set_updated_at();

drop trigger if exists set_user_app_progress_updated_at on public.user_app_progress;
create trigger set_user_app_progress_updated_at
before update on public.user_app_progress
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, display_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', 'Parent'),
    'parent'
  )
  on conflict (id) do update
    set email = excluded.email,
        display_name = coalesce(excluded.display_name, public.users.display_name),
        updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.apps
  (id, slug, name, short_name, description, category, icon, accent, gradient, session_length, sort_order, is_active)
values
  ('math-rocket', 'math-rocket', 'Math Rocket', 'Rocket', 'Blast through number and symbol math questions.', 'Numbers', 'Rocket', 'text-sky-700', 'from-sky-300 via-violet-200 to-yellow-200', 20, 1, true),
  ('food-fractions', 'food-fractions', 'Food Fractions', 'Fractions', 'Learn halves, thirds, quarters, and more using tasty food.', 'Fractions', 'Pizza', 'text-orange-700', 'from-orange-200 via-yellow-100 to-emerald-100', 10, 2, true),
  ('emotion-faces', 'emotion-faces', 'Emotion Faces Game', 'Feelings', 'Learn feelings with faces, stories, and calming games.', 'Feelings', 'Smile', 'text-pink-700', 'from-pink-200 via-yellow-100 to-sky-100', 10, 3, true),
  ('time-learning-clock', 'time-learning-clock', 'Time Learning Clock', 'Clock', 'Learn clocks, daily routines, and time with fun games.', 'Time', 'Clock3', 'text-indigo-700', 'from-indigo-200 via-sky-100 to-yellow-100', 10, 4, true)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  short_name = excluded.short_name,
  description = excluded.description,
  category = excluded.category,
  icon = excluded.icon,
  accent = excluded.accent,
  gradient = excluded.gradient,
  session_length = excluded.session_length,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active,
  updated_at = now();

update public.apps
set is_active = false,
    updated_at = now()
where id in ('money-shop', 'chess-kids', 'zoo-learning');

create index if not exists child_profiles_parent_id_idx on public.child_profiles(parent_id);
create index if not exists user_app_progress_parent_child_idx on public.user_app_progress(parent_id, child_id);
create index if not exists user_app_progress_child_app_idx on public.user_app_progress(child_id, app_id);
create index if not exists sessions_parent_child_idx on public.sessions(parent_id, child_id);
create index if not exists sessions_completed_at_idx on public.sessions(completed_at desc);

alter table public.users enable row level security;
alter table public.child_profiles enable row level security;
alter table public.apps enable row level security;
alter table public.user_app_progress enable row level security;
alter table public.sessions enable row level security;

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete
on public.child_profiles
to authenticated;

grant select
on public.child_profiles
to anon;

grant select
on public.apps
to anon, authenticated;

grant select, insert, update
on public.users
to authenticated;

grant select, insert, update, delete
on public.user_app_progress
to authenticated;

grant select, insert
on public.sessions
to authenticated;

drop policy if exists "Users can read own account" on public.users;
create policy "Users can read own account"
on public.users for select
using (id = auth.uid());

drop policy if exists "Users can insert own account" on public.users;
create policy "Users can insert own account"
on public.users for insert
with check (id = auth.uid());

drop policy if exists "Users can update own account" on public.users;
create policy "Users can update own account"
on public.users for update
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "Parents can read own child profiles" on public.child_profiles;
drop policy if exists "Parents can read their own child profiles" on public.child_profiles;
create policy "Parents can read their own child profiles"
on public.child_profiles for select
to authenticated
using (parent_id = auth.uid());

drop policy if exists "Parents can create own child profiles" on public.child_profiles;
drop policy if exists "Parents can insert their own child profiles" on public.child_profiles;
create policy "Parents can insert their own child profiles"
on public.child_profiles for insert
to authenticated
with check (parent_id = auth.uid());

drop policy if exists "Parents can update own child profiles" on public.child_profiles;
drop policy if exists "Parents can update their own child profiles" on public.child_profiles;
create policy "Parents can update their own child profiles"
on public.child_profiles for update
to authenticated
using (parent_id = auth.uid())
with check (parent_id = auth.uid());

drop policy if exists "Parents can delete own child profiles" on public.child_profiles;
drop policy if exists "Parents can delete their own child profiles" on public.child_profiles;
create policy "Parents can delete their own child profiles"
on public.child_profiles for delete
to authenticated
using (parent_id = auth.uid());

drop policy if exists "Anyone can read active apps" on public.apps;
create policy "Anyone can read active apps"
on public.apps for select
using (is_active = true);

drop policy if exists "Parents can read own app progress" on public.user_app_progress;
create policy "Parents can read own app progress"
on public.user_app_progress for select
using (parent_id = auth.uid());

drop policy if exists "Parents can create own app progress" on public.user_app_progress;
create policy "Parents can create own app progress"
on public.user_app_progress for insert
with check (
  parent_id = auth.uid()
  and exists (
    select 1 from public.child_profiles
    where child_profiles.id = user_app_progress.child_id
      and child_profiles.parent_id = auth.uid()
  )
);

drop policy if exists "Parents can update own app progress" on public.user_app_progress;
create policy "Parents can update own app progress"
on public.user_app_progress for update
using (parent_id = auth.uid())
with check (
  parent_id = auth.uid()
  and exists (
    select 1 from public.child_profiles
    where child_profiles.id = user_app_progress.child_id
      and child_profiles.parent_id = auth.uid()
  )
);

drop policy if exists "Parents can read own sessions" on public.sessions;
create policy "Parents can read own sessions"
on public.sessions for select
using (parent_id = auth.uid());

drop policy if exists "Parents can create own sessions" on public.sessions;
create policy "Parents can create own sessions"
on public.sessions for insert
with check (
  parent_id = auth.uid()
  and exists (
    select 1 from public.child_profiles
    where child_profiles.id = sessions.child_id
      and child_profiles.parent_id = auth.uid()
  )
);
