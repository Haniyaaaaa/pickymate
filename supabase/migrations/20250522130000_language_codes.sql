-- Expand language_preference to all PickyPal regional languages
alter table public.users drop constraint if exists users_language_preference_check;

alter table public.users
  add constraint users_language_preference_check
  check (language_preference in ('en', 'ur', 'pa', 'ps', 'sd', 'sk', 'bal', 'hnd'));
