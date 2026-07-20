insert into public.apps
  (id, slug, name, short_name, description, category, icon, accent, gradient, session_length, sort_order, is_active)
values
  (
    'time-learning-clock',
    'time-learning-clock',
    'Time Learning Clock',
    'Clock',
    'Learn clocks, daily routines, and time with fun games.',
    'Time',
    'Clock3',
    'text-indigo-700',
    'from-indigo-200 via-sky-100 to-yellow-100',
    10,
    4,
    true
  )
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
