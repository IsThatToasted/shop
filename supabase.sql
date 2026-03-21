create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price numeric(10,2) not null default 0,
  compare_price numeric(10,2) not null default 0,
  image text not null,
  tags text[] not null default '{}',
  inventory integer not null default 0,
  status text not null default 'draft' check (status in ('active', 'draft')),
  featured boolean not null default false,
  is_new boolean not null default false,
  description text not null default '',
  details text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

DROP TRIGGER IF EXISTS products_set_updated_at ON public.products;
create trigger products_set_updated_at
before update on public.products
for each row
execute function public.set_updated_at();

alter table public.products enable row level security;

create policy "Public can read active products"
on public.products
for select
using (status = 'active');

create policy "Authenticated users can read all products"
on public.products
for select
to authenticated
using (true);

create policy "Authenticated users can insert products"
on public.products
for insert
to authenticated
with check (true);

create policy "Authenticated users can update products"
on public.products
for update
to authenticated
using (true)
with check (true);

create policy "Authenticated users can delete products"
on public.products
for delete
to authenticated
using (true);

alter publication supabase_realtime add table public.products;
