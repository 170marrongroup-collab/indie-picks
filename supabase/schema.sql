-- H-ITEM TREND / H-IT
-- Run this in the Supabase SQL editor (or `psql`) on a new project.
-- Safe to re-run: objects are created IF NOT EXISTS where possible.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- platforms
-- ---------------------------------------------------------------------------
create table if not exists public.platforms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

insert into public.platforms (name, slug)
values
  ('FANZA', 'fanza'),
  ('Pcolle', 'pcolle'),
  ('FC2', 'fc2-content-market'),
  ('MyFans', 'myfans')
on conflict (slug) do update
set name = excluded.name;

-- ---------------------------------------------------------------------------
-- creators
-- ---------------------------------------------------------------------------
create table if not exists public.creators (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists creators_active_name_idx
  on public.creators (is_active, name);

-- ---------------------------------------------------------------------------
-- genres
-- ---------------------------------------------------------------------------
create table if not exists public.genres (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  pcolle_category_id integer,
  is_featured boolean not null default false,
  featured_description text,
  created_at timestamptz not null default now()
);

create unique index if not exists genres_one_featured_idx
  on public.genres (is_featured)
  where is_featured = true;

-- ---------------------------------------------------------------------------
-- works
-- ---------------------------------------------------------------------------
create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  platform_id uuid references public.platforms(id),
  creator_id uuid references public.creators(id),
  external_id text,
  slug text not null unique,
  title text not null,
  description text,
  image_url text,
  affiliate_url text,
  sample_url text,
  price integer,
  score numeric not null default 0,
  source_rank integer,
  source_rank_type text,
  published_at timestamptz,
  is_active boolean not null default true,
  is_indie boolean not null default false,
  imported_manually boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists works_platform_external_uidx
  on public.works (platform_id, external_id)
  where external_id is not null;

create index if not exists works_active_score_idx
  on public.works (is_active, score desc);

create index if not exists works_active_published_idx
  on public.works (is_active, published_at desc nulls last);

create index if not exists works_creator_idx
  on public.works (creator_id);

-- ---------------------------------------------------------------------------
-- work_genres
-- ---------------------------------------------------------------------------
create table if not exists public.work_genres (
  work_id uuid not null references public.works(id) on delete cascade,
  genre_id uuid not null references public.genres(id) on delete cascade,
  primary key (work_id, genre_id)
);

create index if not exists work_genres_genre_idx
  on public.work_genres (genre_id);

-- ---------------------------------------------------------------------------
-- click_events (application table name; equivalent to a clicks log)
-- ---------------------------------------------------------------------------
create table if not exists public.click_events (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  source text not null check (source in ('detail', 'affiliate')),
  referrer text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists click_events_work_created_idx
  on public.click_events (work_id, created_at desc);

create index if not exists click_events_created_idx
  on public.click_events (created_at desc);

-- ---------------------------------------------------------------------------
-- daily_rankings
-- ---------------------------------------------------------------------------
create table if not exists public.daily_rankings (
  ranking_date date not null,
  rank integer not null,
  work_id uuid not null references public.works(id) on delete cascade,
  score numeric not null default 0,
  primary key (ranking_date, rank),
  unique (ranking_date, work_id)
);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists works_set_updated_at on public.works;
create trigger works_set_updated_at
before update on public.works
for each row execute procedure public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Public (anon / publishable key): read active catalog only.
-- Writes go through the service role (admin APIs, click API, FANZA sync).
-- ---------------------------------------------------------------------------
alter table public.platforms enable row level security;
alter table public.creators enable row level security;
alter table public.genres enable row level security;
alter table public.works enable row level security;
alter table public.work_genres enable row level security;
alter table public.click_events enable row level security;
alter table public.daily_rankings enable row level security;

drop policy if exists "public read platforms" on public.platforms;
create policy "public read platforms"
  on public.platforms for select
  to anon, authenticated
  using (true);

drop policy if exists "public read creators" on public.creators;
create policy "public read creators"
  on public.creators for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "public read genres" on public.genres;
create policy "public read genres"
  on public.genres for select
  to anon, authenticated
  using (true);

drop policy if exists "public read works" on public.works;
create policy "public read works"
  on public.works for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "public read work_genres" on public.work_genres;
create policy "public read work_genres"
  on public.work_genres for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.works w
      where w.id = work_id and w.is_active = true
    )
  );

drop policy if exists "public read daily_rankings" on public.daily_rankings;
create policy "public read daily_rankings"
  on public.daily_rankings for select
  to anon, authenticated
  using (true);

-- click_events: no anon insert/select. The Next.js /api/click route uses the secret key.

-- ---------------------------------------------------------------------------
-- starter genres (optional; admin can add more)
-- ---------------------------------------------------------------------------
insert into public.genres (name, slug, is_featured, featured_description)
values
  ('同人', 'doujin', true, 'FANZA同人を中心に、いま見つけたい作品をピックアップ。'),
  ('個人撮影', 'indie', false, null),
  ('コスプレ', 'cosplay', false, null),
  ('ファンクラブ', 'fanclub', false, null)
on conflict (slug) do nothing;
