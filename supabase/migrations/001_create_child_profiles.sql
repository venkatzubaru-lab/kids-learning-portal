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
