update public.apps
set is_active = false,
    updated_at = now()
where id in ('money-shop', 'chess-kids', 'zoo-learning');

insert into public.apps
  (id, slug, name, short_name, description, category, icon, accent, gradient, session_length, sort_order, is_active)
values
  ('math-rocket', 'math-rocket', 'Math Rocket', 'Rocket', 'Blast through number and symbol math questions.', 'Numbers', 'Rocket', 'text-sky-700', 'from-sky-300 via-violet-200 to-yellow-200', 20, 1, true),
  ('food-fractions', 'food-fractions', 'Food Fractions', 'Fractions', 'Learn halves, thirds, quarters, and more using tasty food.', 'Fractions', 'Pizza', 'text-orange-700', 'from-orange-200 via-yellow-100 to-emerald-100', 10, 2, true)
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
