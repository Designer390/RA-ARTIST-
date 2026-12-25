-- ============================================================================
-- RA ARTIST — Supabase database schema
-- Run this entire file in Supabase Dashboard → SQL Editor (as postgres role).
-- Idempotent: safe to re-run.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Admin authorisation
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'customer')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- SECURITY DEFINER so it works under RLS without recursive policy evaluation.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Shared helpers --------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.sanitize_text(input text, max_length int)
returns text
language sql
immutable
as $$
  select left(
    regexp_replace(
      regexp_replace(coalesce(input, ''), E'[\\000-\\037\\177]', '', 'g'),
      '\s+', ' ', 'g'
    ),
    max_length
  );
$$;

-- Rate limiting ---------------------------------------------------------------
create table if not exists public.submission_rate_limits (
  bucket_key text primary key,
  hits integer not null default 0,
  window_start timestamptz not null default now()
);

create or replace function public.check_rate_limit(
  p_key text,
  p_max_hits int,
  p_window_seconds int
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_start timestamptz;
  v_hits integer;
begin
  select window_start, hits into v_start, v_hits
  from public.submission_rate_limits
  where bucket_key = p_key;

  if v_start is null or now() - v_start > make_interval(secs => p_window_seconds) then
    insert into public.submission_rate_limits (bucket_key, hits, window_start)
    values (p_key, 1, now())
    on conflict (bucket_key) do update set hits = 1, window_start = now();
    return true;
  end if;

  if v_hits >= p_max_hits then
    return false;
  end if;

  update public.submission_rate_limits set hits = hits + 1 where bucket_key = p_key;
  return true;
end;
$$;

revoke all on function public.check_rate_limit(text, int, int) from public;

-- ----------------------------------------------------------------------------
-- 2. Website settings (single row)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  business_name text not null default 'RA Artist',
  tagline text not null default 'The Art of Being Seen',
  description text not null default
    'A contemporary beauty salon in Ludhiana, where considered hair, makeup and bridal artistry meet an unhurried, private atmosphere.',
  about_title text not null default 'Crafted With Quiet Confidence',
  about_text text not null default
    'RA Artist is a beauty salon in Janakpuri, Ludhiana, Punjab. Our work is guided by precision, restraint and an understanding that great style should feel effortless. Every appointment begins with a conversation, so the result is uniquely yours.',
  phone text not null default '+91 80549 30674',
  whatsapp_number text not null default '918054930674',
  address text not null default
    'House no 27, Sadhu Sunder Singh Colony, Street Number 7, near Issa Nagri, Janakpuri, Ludhiana, Punjab 141008',
  opening_hours text not null default 'Monday – Saturday: 10:00 AM – 12:00 AM | Sunday: Closed',
  instagram_url text not null default '',
  maps_url text not null default
    'https://www.google.com/maps/search/?api=1&query=RA+Artist+Ludhiana&query_place_id=ChIJ2_Nf98KDGjkRCkNS-wylM6U',
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 3. Services
-- ----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 100),
  description text not null default '',
  price text, -- admin-managed; left empty until the salon supplies real prices
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists services_updated_at on public.services;
create trigger services_updated_at before update on public.services
  for each row execute function public.touch_updated_at();

do $$
begin
  alter table public.services add constraint services_title_unique unique (title);
exception when duplicate_object or duplicate_table then null;
end $$;

insert into public.services (title, display_order) values
  ('Hair Styling', 1),
  ('Hair Cutting', 2),
  ('Hair Treatments', 3),
  ('Hair Colouring', 4),
  ('Makeup', 5),
  ('Beauty Services', 6),
  ('Bridal Services', 7)
on conflict (title) do nothing;

-- ----------------------------------------------------------------------------
-- 4. Gallery
-- ----------------------------------------------------------------------------
create table if not exists public.gallery_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 2 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

insert into public.gallery_categories (name, slug, display_order) values
  ('Portfolio', 'portfolio', 1),
  ('Interiors', 'interiors', 2),
  ('Hair', 'hair', 3),
  ('Makeup', 'makeup', 4),
  ('Beauty', 'beauty', 5),
  ('Bridal', 'bridal', 6)
on conflict (slug) do nothing;

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  category_id uuid references public.gallery_categories(id) on delete set null,
  image_url text not null,
  storage_path text,
  show_on_homepage boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Authentic photographs retrieved from the RA Artist Google Business profile
-- (place_id: ChIJ2_Nf98KDGjkRCkNS-wylM6U). See assets/PHOTO_SOURCES.md.
insert into public.gallery_items (title, category_id, image_url, show_on_homepage, display_order)
select
  'RA Artist — Portfolio ' || lpad(n::text, 2, '0'),
  (select id from public.gallery_categories where slug = 'portfolio'),
  '/images/business/ra-' || lpad(n::text, 2, '0') || '.webp',
  n <= 6,
  n
from generate_series(1, 10) as n
where not exists (select 1 from public.gallery_items);

-- ----------------------------------------------------------------------------
-- 5. Appointment requests (never auto-confirmed)
-- ----------------------------------------------------------------------------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  full_name text not null,
  phone text not null,
  email text,
  service_id uuid references public.services(id) on delete set null,
  service_name text not null,
  preferred_date date not null,
  preferred_time text not null,
  message text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'completed')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists appointments_status_created_idx
  on public.appointments (status, created_at desc);
create index if not exists appointments_date_idx
  on public.appointments (preferred_date);

drop trigger if exists appointments_updated_at on public.appointments;
create trigger appointments_updated_at before update on public.appointments
  for each row execute function public.touch_updated_at();

-- Public submission via SECURITY DEFINER RPC. Anon cannot read or write this table.
create or replace function public.submit_appointment(
  p_full_name text,
  p_phone text,
  p_email text,
  p_service_id uuid,
  p_preferred_date date,
  p_preferred_time text,
  p_message text,
  p_honeypot text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_phone text;
  v_email text;
  v_time text;
  v_message text;
  v_service_name text;
  v_reference text;
  v_id uuid;
begin
  -- Honeypot field must stay empty (bot trap).
  if coalesce(p_honeypot, '') <> '' then
    return jsonb_build_object('success', false, 'error', 'Submission rejected.');
  end if;

  v_name := public.sanitize_text(p_full_name, 100);
  v_phone := regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g');
  v_email := public.sanitize_text(p_email, 160);
  v_time := public.sanitize_text(p_preferred_time, 5);
  v_message := public.sanitize_text(p_message, 1000);

  if char_length(v_name) < 2 then
    return jsonb_build_object('success', false, 'error', 'Please enter your full name.');
  end if;
  if v_phone !~ '^\+?[0-9]{10,15}$' then
    return jsonb_build_object('success', false, 'error', 'Please enter a valid phone number.');
  end if;
  if v_email <> '' and v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    return jsonb_build_object('success', false, 'error', 'Please enter a valid email address.');
  end if;
  if p_preferred_date is null or p_preferred_date < current_date
     or p_preferred_date > current_date + 365 then
    return jsonb_build_object('success', false, 'error', 'Please choose a valid date within the next year.');
  end if;
  if v_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then
    return jsonb_build_object('success', false, 'error', 'Please choose a valid time.');
  end if;

  select title into v_service_name
  from public.services
  where id = p_service_id and is_active = true;

  if v_service_name is null then
    return jsonb_build_object('success', false, 'error', 'Please select an available service.');
  end if;

  -- Per-phone and global rate limits (spam protection).
  if not public.check_rate_limit('appt:phone:' || md5(v_phone), 3, 3600)
     or not public.check_rate_limit('appt:global:' || to_char(now(), 'YYYYMMDDHH'), 30, 3600) then
    return jsonb_build_object(
      'success', false,
      'error', 'Too many requests. Please call the salon directly or try again later.'
    );
  end if;

  v_reference := 'RA-' || to_char(current_date, 'YYYYMMDD') || '-'
                 || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));

  insert into public.appointments (
    reference, full_name, phone, email, service_id, service_name,
    preferred_date, preferred_time, message, status
  ) values (
    v_reference, v_name, v_phone, nullif(v_email, ''), p_service_id, v_service_name,
    p_preferred_date, v_time, nullif(v_message, ''), 'pending'
  )
  returning id into v_id;

  return jsonb_build_object('success', true, 'reference', v_reference, 'id', v_id);
end;
$$;

revoke all on function public.submit_appointment(text, text, text, uuid, date, text, text, text) from public;
grant execute on function public.submit_appointment(text, text, text, uuid, date, text, text, text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 6. Customer reviews (hidden until approved by admin)
-- ----------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists reviews_updated_at on public.reviews;
create trigger reviews_updated_at before update on public.reviews
  for each row execute function public.touch_updated_at();

create or replace function public.submit_review(
  p_customer_name text,
  p_rating integer,
  p_comment text,
  p_honeypot text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_comment text;
begin
  if coalesce(p_honeypot, '') <> '' then
    return jsonb_build_object('success', false, 'error', 'Submission rejected.');
  end if;

  v_name := public.sanitize_text(p_customer_name, 80);
  v_comment := public.sanitize_text(p_comment, 1000);

  if char_length(v_name) < 2 then
    return jsonb_build_object('success', false, 'error', 'Please enter your name.');
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    return jsonb_build_object('success', false, 'error', 'Please select a rating.');
  end if;
  if char_length(v_comment) < 10 then
    return jsonb_build_object('success', false, 'error', 'Please write at least 10 characters.');
  end if;
  if not public.check_rate_limit(
    'review:name:' || md5(lower(v_name)), 2, 86400
  ) or not public.check_rate_limit(
    'review:global:' || to_char(now(), 'YYYYMMDDHH'), 15, 3600
  ) then
    return jsonb_build_object('success', false, 'error', 'Too many submissions. Please try again later.');
  end if;

  insert into public.reviews (customer_name, rating, comment, status)
  values (v_name, p_rating, v_comment, 'pending');

  return jsonb_build_object('success', true);
end;
$$;

revoke all on function public.submit_review(text, integer, text, text) from public;
grant execute on function public.submit_review(text, integer, text, text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 7. Row Level Security — anon never sees private/admin data
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.gallery_categories enable row level security;
alter table public.gallery_items enable row level security;
alter table public.appointments enable row level security;
alter table public.reviews enable row level security;
alter table public.submission_rate_limits enable row level security;

-- profiles
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles" on public.profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- site_settings (public read, admin write)
drop policy if exists "Public read settings" on public.site_settings;
create policy "Public read settings" on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists "Admins update settings" on public.site_settings;
create policy "Admins update settings" on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- services (active public read, admin full)
drop policy if exists "Public read active services" on public.services;
create policy "Public read active services" on public.services
  for select to anon, authenticated using (is_active or public.is_admin());

drop policy if exists "Admins manage services" on public.services;
create policy "Admins manage services" on public.services
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- gallery categories
drop policy if exists "Public read categories" on public.gallery_categories;
create policy "Public read categories" on public.gallery_categories
  for select to anon, authenticated using (true);

drop policy if exists "Admins manage categories" on public.gallery_categories;
create policy "Admins manage categories" on public.gallery_categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- gallery items
drop policy if exists "Public read gallery" on public.gallery_items;
create policy "Public read gallery" on public.gallery_items
  for select to anon, authenticated using (true);

drop policy if exists "Admins manage gallery" on public.gallery_items;
create policy "Admins manage gallery" on public.gallery_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- appointments: NO anon policy at all. Admin only (writes happen via RPC).
drop policy if exists "Admins manage appointments" on public.appointments;
create policy "Admins manage appointments" on public.appointments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- reviews: public sees approved only; submission via RPC.
drop policy if exists "Public read approved reviews" on public.reviews;
create policy "Public read approved reviews" on public.reviews
  for select to anon, authenticated using (status = 'approved' or public.is_admin());

drop policy if exists "Admins manage reviews" on public.reviews;
create policy "Admins manage reviews" on public.reviews
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- rate limits: admin read only
drop policy if exists "Admins read rate limits" on public.submission_rate_limits;
create policy "Admins read rate limits" on public.submission_rate_limits
  for select to authenticated using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. Storage bucket for admin gallery uploads
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gallery', 'gallery', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view gallery storage" on storage.objects;
create policy "Public can view gallery storage" on storage.objects
  for select to anon, authenticated using (bucket_id = 'gallery');

drop policy if exists "Admins can upload gallery storage" on storage.objects;
create policy "Admins can upload gallery storage" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'gallery' and public.is_admin());

drop policy if exists "Admins can delete gallery storage" on storage.objects;
create policy "Admins can delete gallery storage" on storage.objects
  for delete to authenticated
  using (bucket_id = 'gallery' and public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. Explicit role grants (least privilege; RLS restricts rows further)
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

-- Public read-only content
grant select on public.site_settings, public.services, public.gallery_categories,
  public.gallery_items, public.reviews to anon;

-- Authenticated users: writes are restricted by RLS to admin profiles only;
-- non-admin customers can read only their own profile and approved reviews.
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.site_settings, public.services,
  public.gallery_categories, public.gallery_items, public.appointments,
  public.reviews, public.submission_rate_limits to authenticated;

-- Drop broad default privileges Supabase may grant to anon on private tables
revoke insert, update, delete on public.site_settings, public.services,
  public.gallery_categories, public.gallery_items, public.appointments,
  public.reviews, public.submission_rate_limits, public.profiles from anon;
revoke all on public.appointments, public.submission_rate_limits from anon;

-- ============================================================================
-- FIRST ADMIN SETUP (run once after creating the user in Supabase Auth)
-- Replace the email below with your own, then uncomment:
--
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = 'you@example.com');
--
-- Verify:
-- select u.email, p.role from auth.users u join public.profiles p on p.id = u.id;
-- ============================================================================
