-- PickyPal: core schema (users, restaurants, menu, orders)
-- Run before seed migration.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- users (empty at seed — bot creates row on first chat / onboarding)
-- unique id (uuid) per WhatsApp number
-- ---------------------------------------------------------------------------
create table public.users (
  id uuid primary key default gen_random_uuid(),
  whatsapp_number text not null unique,
  name text,
  city text not null,
  language_preference text not null default 'ur'
    check (language_preference in ('ur', 'pa', 'ps', 'sd', 'sk', 'bal', 'hnd')),
  dietary_type text not null default 'none'
    check (dietary_type in ('none', 'halal', 'vegetarian', 'vegan')),
  disliked_ingredients text[] not null default '{}',
  allergens text[] not null default '{}',
  spice_level smallint not null default 2
    check (spice_level between 0 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index users_city_idx on public.users (city);
create index users_whatsapp_idx on public.users (whatsapp_number);

-- ---------------------------------------------------------------------------
-- restaurants
-- ---------------------------------------------------------------------------
create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null,
  area text,
  cuisine_type text not null,
  is_open boolean not null default true,
  delivery_available boolean not null default true,
  dine_in_available boolean not null default true,
  min_order_amount numeric(10, 2) not null default 0,
  avg_prep_minutes smallint not null default 30,
  rating numeric(2, 1) check (rating between 0 and 5),
  created_at timestamptz not null default now()
);

create index restaurants_city_idx on public.restaurants (city);
create index restaurants_open_idx on public.restaurants (is_open) where is_open = true;

-- ---------------------------------------------------------------------------
-- menu_items
-- ---------------------------------------------------------------------------
create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  dish_name text not null,
  description text,
  ingredients text[] not null default '{}',
  removable_ingredients text[] not null default '{}',
  allergens text[] not null default '{}',
  dietary_tags text[] not null default '{}',
  spice_level smallint not null default 2
    check (spice_level between 0 and 5),
  price numeric(10, 2) not null check (price >= 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create index menu_items_restaurant_idx on public.menu_items (restaurant_id);
create index menu_items_available_idx on public.menu_items (restaurant_id) where is_available = true;

-- ---------------------------------------------------------------------------
-- orders (for later prototype steps)
-- ---------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete restrict,
  restaurant_id uuid not null references public.restaurants (id) on delete restrict,
  items jsonb not null default '[]',
  customisations text[] not null default '{}',
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled')),
  payment_method text
    check (payment_method is null or payment_method in ('cod', 'jazzcash', 'easypaisa')),
  total_amount numeric(10, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_user_idx on public.orders (user_id);
create index orders_status_idx on public.orders (status);

-- ---------------------------------------------------------------------------
-- Preference-safe menu helper (for agent / API queries)
-- ---------------------------------------------------------------------------
create or replace function public.menu_item_safe_for_user(
  p_dietary_type text,
  p_user_allergens text[],
  p_user_dislikes text[],
  p_max_spice smallint,
  p_item_dietary_tags text[],
  p_item_allergens text[],
  p_item_ingredients text[],
  p_item_spice smallint
)
returns boolean
language sql
immutable
as $$
  select
    -- dietary: item must declare a tag matching strict diets
    case
      when p_dietary_type = 'vegan' then p_item_dietary_tags @> array['vegan']
      when p_dietary_type = 'vegetarian' then p_item_dietary_tags && array['vegetarian', 'vegan']
      when p_dietary_type = 'halal' then p_item_dietary_tags @> array['halal']
      else true
    end
    -- allergens: no overlap between user allergens and item allergens/ingredients
    and not (
      coalesce(p_user_allergens, '{}') && (
        coalesce(p_item_allergens, '{}') || coalesce(p_item_ingredients, '{}')
      )
    )
    -- dislikes: none of user's disliked ingredients appear in dish ingredients
    and not (
      coalesce(p_user_dislikes, '{}') && coalesce(p_item_ingredients, '{}')
    )
    -- spice: dish at or below user tolerance (0 = no spice only)
    and coalesce(p_item_spice, 0) <= coalesce(p_max_spice, 5);
$$;

create or replace view public.safe_menu_for_user as
select
  u.id as user_id,
  u.whatsapp_number,
  u.name as user_name,
  u.city as user_city,
  r.id as restaurant_id,
  r.name as restaurant_name,
  r.area,
  r.cuisine_type,
  r.delivery_available,
  r.min_order_amount,
  r.avg_prep_minutes,
  r.rating,
  m.id as menu_item_id,
  m.dish_name,
  m.description,
  m.ingredients,
  m.removable_ingredients,
  m.allergens as item_allergens,
  m.dietary_tags,
  m.spice_level,
  m.price
from public.users u
join public.restaurants r
  on lower(r.city) = lower(u.city)
  and r.is_open = true
join public.menu_items m
  on m.restaurant_id = r.id
  and m.is_available = true
where public.menu_item_safe_for_user(
  u.dietary_type,
  u.allergens,
  u.disliked_ingredients,
  u.spice_level,
  m.dietary_tags,
  m.allergens,
  m.ingredients,
  m.spice_level
);

comment on view public.safe_menu_for_user is
  'Join of users + in-city open restaurants + menu items passing preference/allergen/spice rules.';

-- Restaurants that have at least one safe dish for a user
create or replace view public.safe_restaurants_for_user as
select
  user_id,
  whatsapp_number,
  user_name,
  user_city,
  restaurant_id,
  restaurant_name,
  area,
  cuisine_type,
  delivery_available,
  min_order_amount,
  avg_prep_minutes,
  rating,
  count(*)::int as safe_dish_count,
  min(price) as starts_from_price
from public.safe_menu_for_user
group by
  user_id,
  whatsapp_number,
  user_name,
  user_city,
  restaurant_id,
  restaurant_name,
  area,
  cuisine_type,
  delivery_available,
  min_order_amount,
  avg_prep_minutes,
  rating;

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

create trigger users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

create trigger orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS (prototype: allow read for anon/authenticated; tighten in production)
-- ---------------------------------------------------------------------------
alter table public.users enable row level security;
alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;

create policy "Allow public read users" on public.users
  for select using (true);

create policy "Allow public read restaurants" on public.restaurants
  for select using (true);

create policy "Allow public read menu_items" on public.menu_items
  for select using (true);

create policy "Allow public read orders" on public.orders
  for select using (true);

-- Service role / migrations bypass RLS for inserts via SQL editor or service key
