-- =====================================================================
-- Aishwarya Sah — Portfolio · Supabase schema
-- Paste into Supabase → SQL Editor → Run. Safe to run again.
--
-- Security model (Row Level Security):
--   • Visitors (anon key) can READ published content only, SEND contact
--     messages and RECORD anonymous analytics events. Nothing else.
--   • Admins (emails listed in admin_users, signed in with Supabase Auth)
--     can do everything, including uploading to the "media" bucket.
-- =====================================================================

-- ---------- Admins ----------
create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);
insert into public.admin_users (email) values ('sahaishwarya07@gmail.com') on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Site settings (home, about, contact, site) ----------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------- Content ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null,
  tagline text default '', summary text default '', description text default '',
  cover text default '', images jsonb default '[]'::jsonb, url text default '',
  stage text default '', category text default '', role text default '', year text default '',
  features jsonb default '[]'::jsonb, tags jsonb default '[]'::jsonb,
  sort_order int default 0, featured boolean default false,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz, created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists public.world_items (
  id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null,
  type text default '', platform text default '', video_url text default '', url text default '',
  date text default '', summary text default '', body text default '', cover text default '',
  sort_order int default 0, featured boolean default false,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz, created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists public.workshops (
  id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null,
  date text default '', end_date text default '', time text default '', mode text default '',
  location text default '', capacity text default '', registration_url text default '', audience text default '',
  summary text default '', description text default '', cover text default '',
  sort_order int default 0, featured boolean default false,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz, created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists public.links (
  id uuid primary key default gen_random_uuid(), title text not null, slug text default '', url text not null,
  category text default '', platform text default '', description text default '',
  sort_order int default 0, featured boolean default false,
  status text not null default 'published' check (status in ('draft','published','archived')),
  published_at timestamptz, created_at timestamptz default now(), updated_at timestamptz default now()
);

-- ---------- Gallery ----------
create table if not exists public.gallery_categories (
  id uuid primary key default gen_random_uuid(), name text not null, slug text unique not null, description text default '',
  display_order int default 0, created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists public.gallery_entries (
  id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null, description text default '',
  category_id uuid references public.gallery_categories(id) on delete set null,
  event_name text default '', event_role text default '', location text default '', event_date date,
  external_url text default '', memorable_moments text default '', meaning text default '',
  featured boolean default false,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz, created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists public.gallery_media (
  id uuid primary key default gen_random_uuid(),
  gallery_entry_id uuid not null references public.gallery_entries(id) on delete cascade,
  media_url text not null, storage_key text not null, alt_text text default '', caption text default '',
  display_order int default 0, width int default 1200, height int default 1600, created_at timestamptz default now()
);
create index if not exists gallery_media_entry_idx on public.gallery_media (gallery_entry_id, display_order);

create table if not exists public.gallery_people (
  id uuid primary key default gen_random_uuid(),
  gallery_entry_id uuid not null references public.gallery_entries(id) on delete cascade,
  person_name text not null, professional_role text default '', organization text default '', context text default '',
  permission_confirmed boolean default false, created_at timestamptz default now()
);

-- ---------- Inbox, activity, analytics ----------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(), name text not null, email text not null,
  subject text default '', type text default '', message text not null,
  status text not null default 'new' check (status in ('new','read','archived')),
  created_at timestamptz default now()
);

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(), at timestamptz default now(), action text, entity text, title text
);

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(), type text not null, path text not null,
  ref text, sid text, meta jsonb, at timestamptz not null default now()
);
create index if not exists analytics_events_at_idx on public.analytics_events (at);

-- ---------- Row Level Security ----------
do $$ declare t text; begin
  foreach t in array array['admin_users','site_settings','products','world_items','workshops','links','gallery_categories',
                           'gallery_entries','gallery_media','gallery_people','inquiries','activity_log','analytics_events'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "admin all" on public.%I', t);
    execute format('create policy "admin all" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- public reads
drop policy if exists "public read" on public.site_settings;
create policy "public read" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "public read" on public.gallery_categories;
create policy "public read" on public.gallery_categories for select to anon, authenticated using (true);

do $$ declare t text; begin
  foreach t in array array['products','world_items','workshops','links','gallery_entries'] loop
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select to anon, authenticated using (status = ''published'')', t);
  end loop;
end $$;

drop policy if exists "public read" on public.gallery_media;
create policy "public read" on public.gallery_media for select to anon, authenticated using (
  exists (select 1 from public.gallery_entries e where e.id = gallery_entry_id and e.status = 'published'));

drop policy if exists "public read" on public.gallery_people;
create policy "public read" on public.gallery_people for select to anon, authenticated using (
  permission_confirmed and exists (select 1 from public.gallery_entries e where e.id = gallery_entry_id and e.status = 'published'));

-- visitors may send a message (only as "new", with sane sizes)
drop policy if exists "public insert" on public.inquiries;
create policy "public insert" on public.inquiries for insert to anon, authenticated with check (
  status = 'new' and length(name) between 1 and 120 and length(email) between 3 and 200
  and length(message) between 5 and 5000 and coalesce(length(subject), 0) <= 200);

-- visitors may record analytics events (known types only)
drop policy if exists "public insert" on public.analytics_events;
create policy "public insert" on public.analytics_events for insert to anon, authenticated with check (
  type in ('pageview','gallery_entry_view','gallery_filter','gallery_search','lightbox_open','lightbox_nav',
           'featured_click','external_link','event_link','video_play','inquiry_submit')
  and length(path) <= 300 and coalesce(length(ref), 0) <= 500);

grant select on all tables in schema public to anon, authenticated;
grant insert on public.inquiries, public.analytics_events to anon;
grant insert, update, delete on all tables in schema public to authenticated;

-- ---------- Storage: public "media" bucket, admin-only writes ----------
do $$ begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('media', 'media', true, 15728640, array['image/jpeg','image/png','image/webp','image/avif','image/gif'])
    on conflict (id) do update set public = true;

    drop policy if exists "media public read" on storage.objects;
    create policy "media public read" on storage.objects for select to anon, authenticated using (bucket_id = 'media');
    drop policy if exists "media admin insert" on storage.objects;
    create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
    drop policy if exists "media admin update" on storage.objects;
    create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
    drop policy if exists "media admin delete" on storage.objects;
    create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());
  end if;
end $$;
