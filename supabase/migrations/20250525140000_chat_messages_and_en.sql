-- Chat history persistence + English language preference
alter table public.users drop constraint if exists users_language_preference_check;

alter table public.users
  add constraint users_language_preference_check
  check (language_preference in ('en', 'ur', 'pa', 'ps', 'sd', 'sk', 'bal', 'hnd'));

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete restrict,
  whatsapp_number text not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  language_code text,
  flow_step text,
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_phone_created
  on public.chat_messages (whatsapp_number, created_at desc);

create index if not exists chat_messages_user_created
  on public.chat_messages (user_id, created_at desc);

alter table public.chat_messages enable row level security;

create policy "chat_messages_select_all"
  on public.chat_messages for select
  using (true);
