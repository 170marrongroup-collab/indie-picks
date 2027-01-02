-- H-ITEM TREND / H-IT
-- Safe to run on a new project and to re-run on an existing database.
-- Existing tables are left in place; missing columns, indexes, policies,
-- and triggers are added only when needed.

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

alter table public.platforms add column if not exists id uuid default gen_random_uuid();
alter table public.platforms add column if not exists name text;
alter table public.platforms add column if not exists slug text;
alter table public.platforms add column if not exists created_at timestamptz default now();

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

alter table public.creators add column if not exists id uuid default gen_random_uuid();
alter table public.creators add column if not exists name text;
alter table public.creators add column if not exists slug text;
alter table public.creators add column if not exists description text;
alter table public.creators add column if not exists is_active boolean default true;
alter table public.creators add column if not exists created_at timestamptz default now();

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

alter table public.genres add column if not exists id uuid default gen_random_uuid();
alter table public.genres add column if not exists name text;
alter table public.genres add column if not exists slug text;
alter table public.genres add column if not exists pcolle_category_id integer;
alter table public.genres add column if not exists is_featured boolean default false;
alter table public.genres add column if not exists featured_description text;
alter table public.genres add column if not exists created_at timestamptz default now();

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

alter table public.works add column if not exists id uuid default gen_random_uuid();
alter table public.works add column if not exists platform_id uuid;
alter table public.works add column if not exists creator_id uuid;
alter table public.works add column if not exists external_id text;
alter table public.works add column if not exists slug text;
alter table public.works add column if not exists title text;
alter table public.works add column if not exists description text;
alter table public.works add column if not exists image_url text;
alter table public.works add column if not exists affiliate_url text;
alter table public.works add column if not exists sample_url text;
alter table public.works add column if not exists price integer;
alter table public.works add column if not exists score numeric default 0;
alter table public.works add column if not exists source_rank integer;
alter table public.works add column if not exists source_rank_type text;
alter table public.works add column if not exists published_at timestamptz;
alter table public.works add column if not exists is_active boolean default true;
alter table public.works add column if not exists is_indie boolean default false;
alter table public.works add column if not exists imported_manually boolean default false;
alter table public.works add column if not exists created_at timestamptz default now();
alter table public.works add column if not exists updated_at timestamptz default now();

-- ---------------------------------------------------------------------------
-- work_genres
-- ---------------------------------------------------------------------------
create table if not exists public.work_genres (
  work_id uuid not null references public.works(id) on delete cascade,
  genre_id uuid not null references public.genres(id) on delete cascade,
  primary key (work_id, genre_id)
);

alter table public.work_genres add column if not exists work_id uuid;
alter table public.work_genres add column if not exists genre_id uuid;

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

alter table public.click_events add column if not exists id uuid default gen_random_uuid();
alter table public.click_events add column if not exists work_id uuid;
alter table public.click_events add column if not exists source text;
alter table public.click_events add column if not exists referrer text;
alter table public.click_events add column if not exists user_agent text;
alter table public.click_events add column if not exists created_at timestamptz default now();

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

alter table public.daily_rankings add column if not exists ranking_date date;
alter table public.daily_rankings add column if not exists rank integer;
alter table public.daily_rankings add column if not exists work_id uuid;
alter table public.daily_rankings add column if not exists score numeric default 0;

-- ---------------------------------------------------------------------------
-- unique indexes used by upserts / ranking writes
-- Skip creation when existing rows already violate the uniqueness rule.
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = 'platforms_slug_uidx'
  ) and not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.platforms'::regclass
      and contype in ('u', 'p')
      and pg_get_constraintdef(oid) ilike '%(slug)%'
  ) then
    if exists (
      select slug from public.platforms
      where slug is not null
      group by slug
      having count(*) > 1
    ) then
      raise notice 'platforms.slug has duplicates; unique index was not created';
    else
      create unique index platforms_slug_uidx on public.platforms (slug);
    end if;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = 'creators_slug_uidx'
  ) and not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.creators'::regclass
      and contype in ('u', 'p')
      and pg_get_constraintdef(oid) ilike '%(slug)%'
  ) then
    if exists (
      select slug from public.creators
      where slug is not null
      group by slug
      having count(*) > 1
    ) then
      raise notice 'creators.slug has duplicates; unique index was not created';
    else
      create unique index creators_slug_uidx on public.creators (slug);
    end if;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = 'genres_slug_uidx'
  ) and not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.genres'::regclass
      and contype in ('u', 'p')
      and pg_get_constraintdef(oid) ilike '%(slug)%'
  ) then
    if exists (
      select slug from public.genres
      where slug is not null
      group by slug
      having count(*) > 1
    ) then
      raise notice 'genres.slug has duplicates; unique index was not created';
    else
      create unique index genres_slug_uidx on public.genres (slug);
    end if;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = 'works_slug_uidx'
  ) and not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.works'::regclass
      and contype in ('u', 'p')
      and pg_get_constraintdef(oid) ilike '%(slug)%'
  ) then
    if exists (
      select slug from public.works
      where slug is not null
      group by slug
      having count(*) > 1
    ) then
      raise notice 'works.slug has duplicates; unique index was not created';
    else
      create unique index works_slug_uidx on public.works (slug);
    end if;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = 'works_platform_external_uidx'
  ) then
    if exists (
      select platform_id, external_id
      from public.works
      where platform_id is not null and external_id is not null
      group by platform_id, external_id
      having count(*) > 1
    ) then
      raise notice 'works has duplicate platform_id/external_id pairs; unique index was not created';
    else
      create unique index works_platform_external_uidx
        on public.works (platform_id, external_id)
        where external_id is not null;
    end if;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = 'daily_rankings_date_work_uidx'
  ) and not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.daily_rankings'::regclass
      and contype in ('u', 'p')
      and pg_get_constraintdef(oid) ilike '%ranking_date%'
      and pg_get_constraintdef(oid) ilike '%work_id%'
  ) then
    if exists (
      select ranking_date, work_id
      from public.daily_rankings
      where ranking_date is not null and work_id is not null
      group by ranking_date, work_id
      having count(*) > 1
    ) then
      raise notice 'daily_rankings has duplicate ranking_date/work_id pairs; unique index was not created';
    else
      create unique index daily_rankings_date_work_uidx
        on public.daily_rankings (ranking_date, work_id);
    end if;
  end if;
end $$;

-- Keep at most one featured genre before creating the partial unique index.
update public.genres
set is_featured = false
where is_featured = true
  and id not in (
    select id
    from public.genres
    where is_featured = true
    order by created_at nulls last, id
    limit 1
  );

create unique index if not exists genres_one_featured_idx
  on public.genres (is_featured)
  where is_featured = true;

create index if not exists creators_active_name_idx
  on public.creators (is_active, name);

create index if not exists works_active_score_idx
  on public.works (is_active, score desc);

create index if not exists works_active_published_idx
  on public.works (is_active, published_at desc nulls last);

create index if not exists works_creator_idx
  on public.works (creator_id);

do $$
begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = 'work_genres_pkey'
  ) and not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = 'work_genres_work_genre_uidx'
  ) and not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.work_genres'::regclass
      and contype = 'p'
  ) then
    if exists (
      select work_id, genre_id
      from public.work_genres
      where work_id is not null and genre_id is not null
      group by work_id, genre_id
      having count(*) > 1
    ) then
      raise notice 'work_genres has duplicate pairs; unique index was not created';
    else
      create unique index work_genres_work_genre_uidx
        on public.work_genres (work_id, genre_id);
    end if;
  end if;
end $$;

create index if not exists work_genres_genre_idx
  on public.work_genres (genre_id);

create index if not exists click_events_work_created_idx
  on public.click_events (work_id, created_at desc);

create index if not exists click_events_created_idx
  on public.click_events (created_at desc);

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
-- seed platforms / starter genres
-- ---------------------------------------------------------------------------
insert into public.platforms (name, slug)
values
  ('FANZA', 'fanza'),
  ('Pcolle', 'pcolle'),
  ('FC2', 'fc2-content-market'),
  ('MyFans', 'myfans')
on conflict (slug) do update
set name = excluded.name;

insert into public.genres (name, slug, is_featured, featured_description)
values
  ('同人', 'doujin', false, null),
  ('個人撮影', 'indie', false, null),
  ('コスプレ', 'cosplay', false, null),
  ('ファンクラブ', 'fanclub', false, null)
on conflict (slug) do nothing;

-- Feature 同人 only when the project does not already have a featured genre.
update public.genres
set
  is_featured = true,
  featured_description = coalesce(
    featured_description,
    'FANZA同人を中心に、いま見つけたい作品をピックアップ。'
  )
where slug = 'doujin'
  and not exists (
    select 1
    from public.genres
    where is_featured = true
  );

-- ---------------------------------------------------------------------------
-- video / MyFans additions (idempotent)
-- Re-run this whole file after deploy. Existing rows are preserved.
-- ---------------------------------------------------------------------------
alter table public.works add column if not exists sample_embed_url text;
alter table public.works add column if not exists duration_minutes integer;
alter table public.works add column if not exists floor_slug text;

alter table public.creators add column if not exists affiliate_url text;
alter table public.creators add column if not exists image_url text;
alter table public.creators add column if not exists image_permission boolean default false;
alter table public.creators add column if not exists platform_slug text;
alter table public.creators add column if not exists is_featured boolean default false;

create index if not exists works_sample_score_idx
  on public.works (is_active, score desc)
  where sample_url is not null;

create index if not exists creators_platform_featured_idx
  on public.creators (platform_slug, is_featured, is_active);

-- ---------------------------------------------------------------------------
-- review follow-up additions (idempotent)
-- ---------------------------------------------------------------------------
alter table public.works add column if not exists rating numeric;
alter table public.works add column if not exists list_price integer;
alter table public.works add column if not exists sale_ends_at timestamptz;
alter table public.works add column if not exists review_comment text;
alter table public.works add column if not exists price_fetched_at timestamptz;
alter table public.works add column if not exists last_seen_at timestamptz;
alter table public.works add column if not exists sale_ended boolean default false;

alter table public.click_events add column if not exists utm_source text;
alter table public.click_events add column if not exists utm_medium text;
alter table public.click_events add column if not exists utm_campaign text;
alter table public.click_events add column if not exists landing_path text;
alter table public.click_events add column if not exists creator_id uuid;

alter table public.click_events alter column work_id drop not null;

alter table public.click_events drop constraint if exists click_events_source_check;
alter table public.click_events
  add constraint click_events_source_check
  check (source in ('detail', 'affiliate', 'view'));

create table if not exists public.platform_earnings (
  id uuid primary key default gen_random_uuid(),
  month date not null,
  platform text not null,
  amount_yen integer not null default 0,
  note text,
  created_at timestamptz not null default now(),
  unique (month, platform)
);

alter table public.platform_earnings add column if not exists id uuid default gen_random_uuid();
alter table public.platform_earnings add column if not exists month date;
alter table public.platform_earnings add column if not exists platform text;
alter table public.platform_earnings add column if not exists amount_yen integer default 0;
alter table public.platform_earnings add column if not exists note text;
alter table public.platform_earnings add column if not exists created_at timestamptz default now();

alter table public.platform_earnings enable row level security;

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  name text,
  email text,
  work_url text,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.content_reports add column if not exists id uuid default gen_random_uuid();
alter table public.content_reports add column if not exists kind text;
alter table public.content_reports add column if not exists name text;
alter table public.content_reports add column if not exists email text;
alter table public.content_reports add column if not exists work_url text;
alter table public.content_reports add column if not exists message text;
alter table public.content_reports add column if not exists created_at timestamptz default now();

alter table public.content_reports enable row level security;

-- ---------------------------------------------------------------------------
-- catalog volume + sale info (idempotent)
-- ---------------------------------------------------------------------------
alter table public.works add column if not exists review_count integer;
alter table public.works add column if not exists campaign_title text;
alter table public.works add column if not exists sale_starts_at timestamptz;
alter table public.works add column if not exists previous_price integer;
alter table public.works add column if not exists lowest_price integer;
alter table public.works add column if not exists price_dropped_at timestamptz;
alter table public.works add column if not exists discount_percent integer;

alter table public.creators add column if not exists kind text;

create table if not exists public.work_price_history (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  price integer not null,
  list_price integer,
  recorded_at timestamptz not null default now()
);

alter table public.work_price_history add column if not exists id uuid default gen_random_uuid();
alter table public.work_price_history add column if not exists work_id uuid;
alter table public.work_price_history add column if not exists price integer;
alter table public.work_price_history add column if not exists list_price integer;
alter table public.work_price_history add column if not exists recorded_at timestamptz default now();

create index if not exists work_price_history_work_recorded_idx
  on public.work_price_history (work_id, recorded_at desc);

create table if not exists public.work_creators (
  work_id uuid not null references public.works(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  role text not null default 'creator',
  primary key (work_id, creator_id, role)
);

alter table public.work_creators add column if not exists work_id uuid;
alter table public.work_creators add column if not exists creator_id uuid;
alter table public.work_creators add column if not exists role text default 'creator';

create index if not exists works_sale_discount_idx
  on public.works (is_active, discount_percent desc)
  where discount_percent is not null and discount_percent > 0;

create index if not exists works_sale_ends_idx
  on public.works (is_active, sale_ends_at)
  where sale_ends_at is not null;

create index if not exists works_price_dropped_idx
  on public.works (is_active, price_dropped_at desc)
  where price_dropped_at is not null;

alter table public.work_price_history enable row level security;
alter table public.work_creators enable row level security;

drop policy if exists "public read work_creators" on public.work_creators;
create policy "public read work_creators"
  on public.work_creators for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.works w
      where w.id = work_id and w.is_active = true
    )
  );

-- work_price_history: no public read. Sale labels use denormalized works columns.

-- Merge genres that share the same normalized name. Safe to re-run.
do $$
declare
  rec record;
  keep_id uuid;
  drop_id uuid;
begin
  for rec in
    select lower(trim(name)) as norm
    from public.genres
    where name is not null
    group by lower(trim(name))
    having count(*) > 1
  loop
    select id into keep_id
    from public.genres
    where lower(trim(name)) = rec.norm
    order by created_at nulls last, id
    limit 1;

    for drop_id in
      select id
      from public.genres
      where lower(trim(name)) = rec.norm
        and id <> keep_id
    loop
      insert into public.work_genres (work_id, genre_id)
      select work_id, keep_id
      from public.work_genres
      where genre_id = drop_id
      on conflict do nothing;

      delete from public.work_genres where genre_id = drop_id;
      delete from public.genres where id = drop_id;
    end loop;
  end loop;
end $$;
