-- Run in the Supabase SQL editor. Administrator access is granted by setting
-- app_metadata.role = "admin" on the intended Auth user.

create table if not exists public.site_settings (
  key text primary key,
  image_url text not null,
  headline text not null,
  subheadline text not null,
  cta_text text not null,
  cta_link text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.cars (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  make text not null,
  model text not null,
  year integer not null check (year between 1900 and 2100),
  trim text,
  price_ngn bigint not null check (price_ngn >= 0),
  condition text not null check (condition in ('Brand New', 'Foreign Used / Tokunbo', 'Nigerian Used')),
  body_type text not null,
  mileage_km integer not null default 0 check (mileage_km >= 0),
  transmission text not null,
  fuel_type text not null,
  color text not null default '',
  interior_color text,
  engine text,
  vin text,
  location text not null default 'Lagos',
  description text not null default '',
  photo_urls text[] not null default '{}',
  is_featured boolean not null default false,
  status text not null default 'available' check (status in ('available', 'reserved', 'sold')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  inquiry_type text not null check (inquiry_type in ('inspection', 'test_drive', 'vehicle_inquiry', 'trade_in')),
  car_id uuid references public.cars(id) on delete set null,
  message text,
  contacted boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists cars_status_created_at_idx on public.cars (status, created_at desc);
create index if not exists cars_featured_idx on public.cars (is_featured desc);
create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);

alter table public.site_settings enable row level security;
alter table public.cars enable row level security;
alter table public.inquiries enable row level security;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings"
  on public.site_settings for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Public can read cars" on public.cars;
create policy "Public can read cars"
  on public.cars for select to anon, authenticated using (true);
drop policy if exists "Admins manage cars" on public.cars;
create policy "Admins manage cars"
  on public.cars for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Anyone can submit an inquiry" on public.inquiries;
create policy "Anyone can submit an inquiry"
  on public.inquiries for insert to anon, authenticated with check (true);
drop policy if exists "Admins view inquiries" on public.inquiries;
create policy "Admins view inquiries"
  on public.inquiries for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Admins update inquiries" on public.inquiries;
create policy "Admins update inquiries"
  on public.inquiries for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

insert into public.site_settings (key, image_url, headline, subheadline, cta_text, cta_link)
values (
  'hero',
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2400&q=90',
  'A finer way to move.',
  'Discover exceptional vehicles, thoughtfully sourced for the journeys ahead.',
  'Explore the collection',
  '#inventory'
)
on conflict (key) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('moto-media', 'moto-media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view moto media" on storage.objects;
create policy "Public can view moto media"
  on storage.objects for select to anon, authenticated using (bucket_id = 'moto-media');
drop policy if exists "Admins upload moto media" on storage.objects;
create policy "Admins upload moto media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'moto-media' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Admins update moto media" on storage.objects;
create policy "Admins update moto media"
  on storage.objects for update to authenticated
  using (bucket_id = 'moto-media' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check (bucket_id = 'moto-media' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Admins delete moto media" on storage.objects;
create policy "Admins delete moto media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'moto-media' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
