-- Restaurant Owner Portal schema extensions
-- Extends existing PickyPal tables for portal auth, menu photos, and order management.

-- ---------------------------------------------------------------------------
-- restaurants: portal fields
-- ---------------------------------------------------------------------------
alter table public.restaurants
  add column if not exists whatsapp_number text,
  add column if not exists address text,
  add column if not exists is_approved boolean not null default false,
  add column if not exists owner_email text,
  add column if not exists owner_user_id uuid references auth.users (id) on delete set null,
  add column if not exists owner_name text;

create unique index if not exists restaurants_owner_email_idx
  on public.restaurants (owner_email)
  where owner_email is not null;

create index if not exists restaurants_owner_user_idx
  on public.restaurants (owner_user_id);

-- ---------------------------------------------------------------------------
-- menu_items: portal fields (name alias via dish_name, add category + photo)
-- ---------------------------------------------------------------------------
alter table public.menu_items
  add column if not exists category text default 'Main',
  add column if not exists photo_url text;

-- ---------------------------------------------------------------------------
-- ingredients (normalized per menu item)
-- ---------------------------------------------------------------------------
create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  menu_item_id uuid not null references public.menu_items (id) on delete cascade,
  name text not null,
  is_removable boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists ingredients_menu_item_idx on public.ingredients (menu_item_id);

-- ---------------------------------------------------------------------------
-- orders: portal fields + expanded status
-- ---------------------------------------------------------------------------
alter table public.orders
  alter column user_id drop not null;

alter table public.orders
  add column if not exists customer_name text,
  add column if not exists customer_whatsapp text,
  add column if not exists delivery_address text,
  add column if not exists payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  add column if not exists special_instructions text;

-- Drop old status constraint and add portal statuses
alter table public.orders drop constraint if exists orders_status_check;

alter table public.orders
  add constraint orders_status_check check (
    status in (
      'pending', 'accepted', 'preparing', 'ready',
      'picked_up', 'delivered', 'rejected',
      'confirmed', 'out_for_delivery', 'cancelled'
    )
  );

create index if not exists orders_restaurant_idx on public.orders (restaurant_id);
create index if not exists orders_restaurant_status_idx on public.orders (restaurant_id, status);

-- ---------------------------------------------------------------------------
-- Storage bucket for menu photos
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('menu-photos', 'menu-photos', true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- RLS: restaurant owners manage their own data
-- ---------------------------------------------------------------------------
create or replace function public.current_restaurant_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.restaurants
  where owner_user_id = auth.uid()
  limit 1;
$$;

-- restaurants
drop policy if exists "Owners read own restaurant" on public.restaurants;
create policy "Owners read own restaurant" on public.restaurants
  for select using (owner_user_id = auth.uid() or is_approved = true);

drop policy if exists "Owners update own restaurant" on public.restaurants;
create policy "Owners update own restaurant" on public.restaurants
  for update using (owner_user_id = auth.uid());

drop policy if exists "Authenticated insert restaurant application" on public.restaurants;
create policy "Authenticated insert restaurant application" on public.restaurants
  for insert with check (auth.uid() is not null and owner_user_id = auth.uid());

-- menu_items
drop policy if exists "Owners manage own menu" on public.menu_items;
create policy "Owners manage own menu" on public.menu_items
  for all using (restaurant_id = public.current_restaurant_id());

drop policy if exists "Public read approved menu" on public.menu_items;
create policy "Public read approved menu" on public.menu_items
  for select using (
    exists (
      select 1 from public.restaurants r
      where r.id = menu_items.restaurant_id and r.is_approved = true
    )
  );

-- ingredients
alter table public.ingredients enable row level security;

create policy "Owners manage ingredients" on public.ingredients
  for all using (
    exists (
      select 1 from public.menu_items m
      where m.id = ingredients.menu_item_id
        and m.restaurant_id = public.current_restaurant_id()
    )
  );

create policy "Public read ingredients" on public.ingredients
  for select using (
    exists (
      select 1 from public.menu_items m
      join public.restaurants r on r.id = m.restaurant_id
      where m.id = ingredients.menu_item_id and r.is_approved = true
    )
  );

-- orders
drop policy if exists "Owners manage own orders" on public.orders;
create policy "Owners manage own orders" on public.orders
  for all using (restaurant_id = public.current_restaurant_id());

drop policy if exists "Service insert orders" on public.orders;
create policy "Service insert orders" on public.orders
  for insert with check (true);

-- storage policies for menu photos
create policy "Owners upload menu photos"
  on storage.objects for insert
  with check (
    bucket_id = 'menu-photos'
    and auth.uid() is not null
  );

create policy "Public read menu photos"
  on storage.objects for select
  using (bucket_id = 'menu-photos');

create policy "Owners update menu photos"
  on storage.objects for update
  using (bucket_id = 'menu-photos' and auth.uid() is not null);

create policy "Owners delete menu photos"
  on storage.objects for delete
  using (bucket_id = 'menu-photos' and auth.uid() is not null);

-- Enable realtime for orders
alter publication supabase_realtime add table public.orders;
