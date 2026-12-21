-- Ton+ Society · database v4 add-on: usage counts, error reports, admin tools.
-- Paste into Supabase → SQL Editor → New query → Run (after v1–v3).
create table if not exists public.usage_days (day date not null, device uuid not null, primary key (day, device));
create table if not exists public.usage_counts (day date not null, kind text not null, n int not null default 0, primary key (day, kind));
create table if not exists public.errors (
  id bigserial primary key, at timestamptz not null default now(),
  msg text not null, view text, ua text, ver text);
alter table public.usage_days enable row level security;
alter table public.usage_counts enable row level security;
alter table public.errors enable row level security;

-- Anonymous usage: one "active" row per device per day + counters like game:501, feature:pd. No personal data.
create or replace function public.track(p_device uuid, p_counts jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare k text; v int; n int := 0;
begin
  insert into usage_days(day, device) values (current_date, p_device) on conflict do nothing;
  for k, v in select key, least(greatest(value::int, 0), 500) from jsonb_each_text(coalesce(p_counts, '{}'::jsonb)) loop
    n := n + 1; exit when n > 40;
    if k ~ '^[a-z0-9_:+-]{1,40}$' and v > 0 then
      insert into usage_counts(day, kind, n) values (current_date, k, v)
      on conflict (day, kind) do update set n = usage_counts.n + excluded.n;
    end if;
  end loop;
end $$;

-- Crash reports (no personal data): message, screen, device type, app version
create or replace function public.report_error(p_msg text, p_view text, p_ua text, p_ver text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from errors where at > now() - interval '1 minute') > 200 then return; end if;
  insert into errors(msg, view, ua, ver) values (left(p_msg, 500), left(p_view, 40), left(p_ua, 200), left(p_ver, 20));
end $$;

-- ---------- admin (only callable with the secret key, from the server) ----------
create or replace function public.admin_overview() returns jsonb
language sql security definer stable set search_path = public as $$
  select jsonb_build_object(
    'members', (select count(*) from profiles),
    'new_7d', (select count(*) from profiles where created_at > now() - interval '7 days'),
    'active_today', (select count(*) from usage_days where day = current_date),
    'active_7d', (select count(distinct device) from usage_days where day > current_date - 7),
    'active_by_day', (select coalesce(jsonb_agg(x order by d), '[]') from (select day d, jsonb_build_object('day', day, 'n', count(*)) x from usage_days where day > current_date - 14 group by day) s),
    'counts_30d', (select coalesce(jsonb_object_agg(kind, n), '{}') from (select kind, sum(n) n from usage_counts where day > current_date - 30 group by kind) s),
    'matches', (select count(*) from matches),
    'feedback', (select count(*) from feedback),
    'errors_7d', (select count(*) from errors where at > now() - interval '7 days'),
    'db_bytes', pg_database_size(current_database()));
$$;
create or replace function public.admin_reset_pin(p_email text, p_pin text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  if p_pin !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;
  update profiles set pin_hash = crypt(p_pin, gen_salt('bf')) where email = lower(trim(p_email));
  if not found then return false; end if;
  delete from pin_attempts where email = lower(trim(p_email));
  return true;
end $$;

revoke all on function public.track(uuid,jsonb), public.report_error(text,text,text,text),
  public.admin_overview(), public.admin_reset_pin(text,text) from public, anon, authenticated;
grant execute on function public.track(uuid,jsonb), public.report_error(text,text,text,text) to anon, authenticated;
grant execute on function public.admin_overview(), public.admin_reset_pin(text,text) to service_role;
