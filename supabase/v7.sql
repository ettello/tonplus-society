-- Ton+ Society · database v7 add-on: one-time codes for "Forgot PIN" emails.
-- Paste into Supabase → SQL Editor → New query → Run. Only the server (secret key) can read this table.
create table if not exists public.pin_codes (
  email text primary key,
  code_hash text not null,
  expires_at timestamptz not null,
  tries int not null default 0,
  sent int not null default 0,
  window_start timestamptz not null default now()
);
alter table public.pin_codes enable row level security;
revoke all on public.pin_codes from anon, authenticated;
