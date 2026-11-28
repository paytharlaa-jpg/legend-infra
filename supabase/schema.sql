-- Legend Infra — run this once in Supabase → SQL Editor.

create extension if not exists "pgcrypto";

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  category text not null default 'Residential',
  location text default '',
  year text default '',
  area text default '',
  summary text default '',
  cover_url text default '',
  images text[] default '{}',
  featured boolean default false,
  sort int default 0,
  created_at timestamptz default now()
);

create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  tagline text default '',
  summary text default '',
  body text default '',
  cover_url text default '',
  features text[] default '{}',
  sort int default 0,
  created_at timestamptz default now()
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text default '',
  quote text not null,
  rating int default 5,
  sort int default 0,
  created_at timestamptz default now()
);

create table if not exists faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort int default 0,
  created_at timestamptz default now()
);

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text default '',
  body text default '',
  cover_url text default '',
  published_at date default now(),
  published boolean default true,
  created_at timestamptz default now()
);

create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text default '',
  email text default '',
  service text default '',
  message text default '',
  created_at timestamptz default now()
);

-- Row Level Security: anyone can read content, only signed-in admins can write.
do $$
declare t text;
begin
  foreach t in array array['projects','services','reviews','faqs','posts'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "public read" on %I', t);
    execute format('create policy "public read" on %I for select using (true)', t);
    execute format('drop policy if exists "admin write" on %I', t);
    execute format('create policy "admin write" on %I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

alter table enquiries enable row level security;
drop policy if exists "anyone can submit" on enquiries;
create policy "anyone can submit" on enquiries for insert to anon, authenticated with check (true);
drop policy if exists "admin manage" on enquiries;
create policy "admin manage" on enquiries for all to authenticated using (true) with check (true);

-- Public image bucket
insert into storage.buckets (id, name, public) values ('media', 'media', true)
  on conflict (id) do nothing;
drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media admin write" on storage.objects;
create policy "media admin write" on storage.objects for all to authenticated
  using (bucket_id = 'media') with check (bucket_id = 'media');
