-- Sprzęt który się opłaca: schemat, RLS i seed
create extension if not exists "pgcrypto";

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null check (category in ('kitchen','tools','home','cleaning')),
  price_gbp numeric(8,2) not null check (price_gbp >= 0),
  shop text not null,
  editorial_score numeric(2,1) not null check (editorial_score between 0 and 5),
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  author text not null check (char_length(author) between 2 and 40),
  rating int not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 10 and 2000),
  is_approved boolean not null default false,
  language text not null check (language in ('pl','en','de','fr')),
  created_at timestamptz not null default now()
);
create index if not exists reviews_product_idx on public.reviews (product_id) where is_approved;

alter table public.products enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products for select to anon, authenticated using (true);

drop policy if exists "reviews public read approved" on public.reviews;
create policy "reviews public read approved" on public.reviews for select to anon, authenticated using (is_approved = true);

drop policy if exists "reviews public insert approved" on public.reviews;
create policy "reviews public insert approved" on public.reviews for insert to anon, authenticated with check (is_approved = true);

insert into public.products (id, slug, category, price_gbp, shop, editorial_score) values
  ('11111111-1111-4111-8111-111111111111', 'air-fryer',        'kitchen',  89.99, 'Argos',      4.7),
  ('22222222-2222-4222-8222-222222222222', 'cordless-drill',   'tools',    79.00, 'Screwfix',   4.5),
  ('33333333-3333-4333-8333-333333333333', 'cordless-vacuum',  'cleaning', 199.00, 'Currys',    4.8),
  ('44444444-4444-4444-8444-444444444444', 'washing-machine',  'home',     349.00, 'AO.com',    4.2),
  ('55555555-5555-4555-8555-555555555555', 'espresso-machine', 'kitchen',  179.00, 'John Lewis', 4.4),
  ('66666666-6666-4666-8666-666666666666', 'robot-vacuum',     'cleaning', 229.00, 'Amazon UK', 4.1)
on conflict (slug) do nothing;
