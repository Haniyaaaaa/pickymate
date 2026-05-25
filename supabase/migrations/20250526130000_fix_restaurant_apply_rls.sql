-- Fix: allow authenticated users to submit restaurant applications
-- Run this in Supabase → SQL Editor if apply form shows RLS error.

-- Ensure portal columns exist (safe if already applied)
alter table public.restaurants
  add column if not exists whatsapp_number text,
  add column if not exists address text,
  add column if not exists is_approved boolean not null default false,
  add column if not exists owner_email text,
  add column if not exists owner_user_id uuid references auth.users (id) on delete set null,
  add column if not exists owner_name text;

-- INSERT: logged-in user can apply (must link row to their auth id)
drop policy if exists "Authenticated insert restaurant application" on public.restaurants;
create policy "Authenticated insert restaurant application"
  on public.restaurants
  for insert
  to authenticated
  with check (
    owner_user_id = auth.uid()
    and coalesce(is_approved, false) = false
  );

-- SELECT: owner sees own row even while pending; public sees approved only
drop policy if exists "Allow public read restaurants" on public.restaurants;
drop policy if exists "Owners read own restaurant" on public.restaurants;

create policy "Restaurants read policy"
  on public.restaurants
  for select
  using (
    is_approved = true
    or owner_user_id = auth.uid()
  );

-- UPDATE: owner can update own restaurant (e.g. open/closed toggle)
drop policy if exists "Owners update own restaurant" on public.restaurants;
create policy "Owners update own restaurant"
  on public.restaurants
  for update
  to authenticated
  using (owner_user_id = auth.uid())
  with check (owner_user_id = auth.uid());
