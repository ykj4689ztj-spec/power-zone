create table if not exists public.catalog_categories (
  slug text primary key check (slug ~ '^[a-z0-9-]{1,80}$'),
  name text not null check (char_length(trim(name)) between 1 and 100),
  page_path text not null check (page_path ~ '^[A-Za-z0-9-]+\.html$'),
  sort_order integer not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.catalog_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,100}$'),
  name text not null check (char_length(trim(name)) between 1 and 160),
  category_slug text not null references public.catalog_categories(slug) on update cascade,
  price numeric(12,2) check (price is null or price >= 0),
  image_url text,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.catalog_categories enable row level security;
alter table public.catalog_products enable row level security;

grant select on public.catalog_categories, public.catalog_products to anon, authenticated;
grant insert, update, delete on public.catalog_categories, public.catalog_products to authenticated;

drop policy if exists "Anyone can read active catalog categories" on public.catalog_categories;
create policy "Anyone can read active catalog categories" on public.catalog_categories
  for select to anon, authenticated using (active);
drop policy if exists "Admins manage catalog categories" on public.catalog_categories;
create policy "Admins manage catalog categories" on public.catalog_categories
  for all to authenticated using ((select public.is_powerzone_admin())) with check ((select public.is_powerzone_admin()));

drop policy if exists "Anyone can read active catalog products" on public.catalog_products;
create policy "Anyone can read active catalog products" on public.catalog_products
  for select to anon, authenticated using (active);
drop policy if exists "Admins manage catalog products" on public.catalog_products;
create policy "Admins manage catalog products" on public.catalog_products
  for all to authenticated using ((select public.is_powerzone_admin())) with check ((select public.is_powerzone_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalog-images', 'catalog-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public read catalog images" on storage.objects;
create policy "Public read catalog images" on storage.objects
  for select to anon, authenticated using (bucket_id = 'catalog-images');
drop policy if exists "Admins upload catalog images" on storage.objects;
create policy "Admins upload catalog images" on storage.objects
  for insert to authenticated with check (bucket_id = 'catalog-images' and (select public.is_powerzone_admin()));
drop policy if exists "Admins update catalog images" on storage.objects;
create policy "Admins update catalog images" on storage.objects
  for update to authenticated using (bucket_id = 'catalog-images' and (select public.is_powerzone_admin()))
  with check (bucket_id = 'catalog-images' and (select public.is_powerzone_admin()));
drop policy if exists "Admins delete catalog images" on storage.objects;
create policy "Admins delete catalog images" on storage.objects
  for delete to authenticated using (bucket_id = 'catalog-images' and (select public.is_powerzone_admin()));
