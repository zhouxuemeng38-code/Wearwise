create extension if not exists vector;

create table if not exists clothing_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  name text not null,
  category text not null,
  color text not null,
  material text,
  style_tags text[] not null default '{}',
  season_tags text[] not null default '{}',
  silhouette_tags text[] not null default '{}',
  warmth text not null,
  metadata_json jsonb not null default '{}',
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists inspiration_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  source_platform text not null,
  source_url text,
  raw_text text,
  image_urls text[] not null default '{}',
  parsed_tags text[] not null default '{}',
  color_tags text[] not null default '{}',
  item_tags text[] not null default '{}',
  silhouette_tags text[] not null default '{}',
  scene_tags text[] not null default '{}',
  body_hints text[] not null default '{}',
  embedding vector(1536),
  created_at timestamptz not null default now()
);

create table if not exists body_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  height integer,
  weight_optional integer,
  shoulder_type text not null,
  waistline_type text not null,
  hip_type text not null,
  leg_ratio_type text not null,
  fit_goals text[] not null default '{}',
  avoid_points text[] not null default '{}',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists outfit_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  request jsonb not null,
  outfits jsonb not null,
  created_at timestamptz not null default now()
);
