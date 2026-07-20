insert into public.apps
  (id, slug, name, short_name, description, category, icon, accent, gradient, session_length, sort_order, is_active)
values
  (
    'emotion-faces',
    'emotion-faces',
    'Emotion Faces Game',
    'Feelings',
    'Learn feelings with faces, stories, and calming games.',
    'Feelings',
    'Smile',
    'text-pink-700',
    'from-pink-200 via-yellow-100 to-sky-100',
    10,
    3,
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
