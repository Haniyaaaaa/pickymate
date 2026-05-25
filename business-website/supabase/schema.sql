-- Restaurant Owner Portal — full schema (standalone reference)
-- Use migration 20250526120000_restaurant_portal.sql for incremental deploy on existing DB.

create extension if not exists "pgcrypto";

-- restaurants
create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  whatsapp_number text,
  address text,
  city text not null,
  cuisine_type text not null,
  is_approved boolean not null default false,
  is_open boolean not null default true,
  owner_email text unique,
  owner_name text,
  owner_user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- menu_items
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  name text not null,
  category text not null default 'Main',
  price numeric(10, 2) not null check (price >= 0),
  photo_url text,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

-- ingredients
create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  menu_item_id uuid not null references public.menu_items (id) on delete cascade,
  name text not null,
  is_removable boolean not null default true
);

-- orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete restrict,
  customer_name text,
  customer_whatsapp text,
  items jsonb not null default '[]',
  customisations text[] not null default '{}',
  delivery_address text,
  payment_method text check (payment_method is null or payment_method in ('cod', 'jazzcash', 'easypaisa', 'card')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  total_amount numeric(10, 2) not null default 0,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered', 'rejected')),
  special_instructions text,
  created_at timestamptz not null default now()
);

create index if not exists orders_restaurant_idx on public.orders (restaurant_id);
create index if not exists menu_items_restaurant_idx on public.menu_items (restaurant_id);
create index if not exists ingredients_menu_item_idx on public.ingredients (menu_item_id);
