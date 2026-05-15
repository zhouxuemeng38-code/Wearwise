create table if not exists clothing_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  name text not null,
  category text not null,
  color text not null,
  material text,
  style_tags text[] not null default '{}',
  warmth text not null,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists outfit_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  request jsonb not null,
  outfits jsonb not null,
  created_at timestamptz not null default now()
);
