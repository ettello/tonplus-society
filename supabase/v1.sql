-- Ton+ Society · database v1 (Supabase / Postgres)
-- Paste this whole file into Supabase → SQL Editor → Run. Safe to run once on a new project.
--
-- How access works
--  * The app never reads or writes tables directly. Everything goes through the functions below
--    (RLS is on and there are no table policies, so direct access is denied).
--  * Each device creates a random "device token" and keeps it locally. Signing in with
--    email + PIN binds the member to that device (one device at a time). The token is the
--    device's proof of who it is; PINs are only ever stored as bcrypt hashes.
--  * Joining a match on someone else's device (e.g. the bar iPad) uses the PIN to get a
--    12-hour "confirm token". That device can then send stat updates for that member,
--    which the member's own device picks up on its next sync.

create extension if not exists pgcrypto with schema extensions;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and position('@' in email) > 1),
  name text not null check (length(name) between 1 and 30),
  name_key text generated always as (lower(name)) stored unique,
  country text not null default 'US',
  member_no serial unique,
  pin_hash text not null,
  device_token uuid unique,                 -- the one device signed in as this member
  crest text not null default 'shield',
  level text,
  public_profile boolean not null default true,
  marketing_opt_in boolean not null default false,
  data jsonb not null default '{}'::jsonb,  -- the member's stats blob, written only by their own device
  r01 int, rcr int,                         -- copies of ratings for search and leaderboards
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.pin_attempts (
  email text not null,
  at timestamptz not null default now(),
  ok boolean not null
);
create index on public.pin_attempts (email, at);

create table public.confirms (               -- "PIN once for the night" on another device
  token uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  device_token uuid not null,
  expires_at timestamptz not null default now() + interval '12 hours'
);

create table public.stat_events (            -- updates sent by other devices, applied by the owner's device
  id bigserial primary key,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  from_device uuid not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
create index on public.stat_events (profile_id, id);

create table public.matches (                -- archive of finished matches (full turn log)
  id text primary key,                       -- created on the device, so offline matches keep their id
  device_token uuid not null,
  players jsonb not null,                    -- [{name, email|null, bot|null}]
  data jsonb not null,
  finished_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.feedback (
  id bigserial primary key,
  body text not null check (length(body) <= 4000),
  meta jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.pin_attempts enable row level security;
alter table public.confirms enable row level security;
alter table public.stat_events enable row level security;
alter table public.matches enable row level security;
alter table public.feedback enable row level security;

-- ---------- helpers ----------
create or replace function public._norm(p_email text) returns text language sql immutable as
$$ select lower(trim(p_email)) $$;

-- 10 wrong PINs per account per hour, then locked until the hour rolls over.
-- A wrong PIN returns an empty profile (not an error) so the failed attempt is still recorded.
create or replace function public._pin_check(p_email text, p_pin text) returns public.profiles
language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles; fails int;
begin
  if p_pin !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;
  select count(*) into fails from pin_attempts where email = _norm(p_email) and not ok and at > now() - interval '1 hour';
  if fails >= 10 then raise exception 'Too many wrong PINs. Try again in an hour.'; end if;
  select * into p from profiles where email = _norm(p_email);
  if p.id is null then raise exception 'No member with that email'; end if;
  if p.pin_hash <> crypt(p_pin, p.pin_hash) then
    insert into pin_attempts(email, ok) values (_norm(p_email), false);
    return null;
  end if;
  insert into pin_attempts(email, ok) values (_norm(p_email), true);
  return p;
end $$;

create or replace function public._public(p public.profiles) returns jsonb language sql stable as
$$ select jsonb_build_object('email', p.email, 'name', p.name, 'country', p.country, 'member_no', p.member_no,
     'crest', p.crest, 'r01', p.r01, 'rcr', p.rcr, 'since', p.created_at,
     'stats', case when p.public_profile then p.data->'pub' else null end) $$;

-- ---------- sign up / sign in ----------
create or replace function public.sign_up(p_device uuid, p_email text, p_name text, p_pin text,
  p_country text, p_level text, p_marketing boolean, p_data jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles;
begin
  if p_pin !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;
  if exists (select 1 from profiles where email = _norm(p_email)) then raise exception 'That email is already a member'; end if;
  if exists (select 1 from profiles where name_key = lower(trim(p_name))) then raise exception 'That name is taken'; end if;
  update profiles set device_token = null where device_token = p_device;   -- this device signs out of anyone else
  insert into profiles(email, name, country, pin_hash, device_token, level, marketing_opt_in, data)
  values (_norm(p_email), trim(p_name), coalesce(nullif(p_country,''),'US'), crypt(p_pin, gen_salt('bf')),
          p_device, p_level, coalesce(p_marketing,false), coalesce(p_data,'{}'::jsonb))
  returning * into p;
  return _public(p) || jsonb_build_object('data', p.data, 'level', p.level);
end $$;

-- Signing in moves the member to this device; their old device is signed out on its next sync.
create or replace function public.sign_in(p_device uuid, p_email text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles;
begin
  p := _pin_check(p_email, p_pin);
  if p.id is null then return jsonb_build_object('error','Wrong PIN'); end if;
  update profiles set device_token = null where device_token = p_device and id <> p.id;
  update profiles set device_token = p_device, updated_at = now() where id = p.id returning * into p;
  return _public(p) || jsonb_build_object('data', p.data, 'level', p.level);
end $$;

create or replace function public.sign_out(p_device uuid) returns void
language sql security definer set search_path = public as
$$ update profiles set device_token = null where device_token = p_device $$;

-- ---------- the member's own device ----------
-- Returns the profile, or null if this device is no longer signed in (signed in elsewhere).
create or replace function public.me(p_device uuid) returns jsonb
language sql security definer stable set search_path = public as
$$ select _public(p) || jsonb_build_object('data', p.data, 'level', p.level) from profiles p where p.device_token = p_device $$;

create or replace function public.save_me(p_device uuid, p_data jsonb, p_r01 int default null, p_rcr int default null,
  p_crest text default null, p_public boolean default null)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if octet_length(p_data::text) > 500000 then raise exception 'Profile data too large'; end if;
  update profiles set data = p_data, r01 = coalesce(p_r01, r01), rcr = coalesce(p_rcr, rcr),
    crest = coalesce(p_crest, crest), public_profile = coalesce(p_public, public_profile), updated_at = now()
  where device_token = p_device;
  return found;
end $$;

create or replace function public.change_pin(p_device uuid, p_old text, p_new text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles;
begin
  select * into p from profiles where device_token = p_device;
  if p.id is null then raise exception 'Not signed in'; end if;
  if (_pin_check(p.email, p_old)).id is null then return false; end if;
  if p_new !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;
  update profiles set pin_hash = crypt(p_new, gen_salt('bf')) where id = p.id;
  return true;
end $$;

-- Stat updates other devices sent for this member since the given id
create or replace function public.pull_events(p_device uuid, p_after bigint)
returns setof public.stat_events language sql security definer stable set search_path = public as
$$ select e.* from stat_events e join profiles p on p.id = e.profile_id
   where p.device_token = p_device and e.id > coalesce(p_after,0) order by e.id limit 500 $$;

-- ---------- other devices (bar iPad, a friend's phone) ----------
create or replace function public.find_player(p_email text) returns jsonb
language sql security definer stable set search_path = public as
$$ select _public(p) from profiles p where p.email = _norm(p_email) $$;

-- PIN check for joining a match on this device; returns a 12h confirm token
create or replace function public.confirm_player(p_device uuid, p_email text, p_pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles; t uuid;
begin
  p := _pin_check(p_email, p_pin);
  if p.id is null then return jsonb_build_object('error','Wrong PIN'); end if;
  delete from confirms where expires_at < now();
  insert into confirms(profile_id, device_token) values (p.id, p_device) returning token into t;
  return _public(p) || jsonb_build_object('confirm', t);
end $$;

-- Send a member's stat update from this device (needs a live confirm token, or being that member)
create or replace function public.push_event(p_device uuid, p_email text, p_confirm uuid, p_payload jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  if octet_length(p_payload::text) > 50000 then raise exception 'Update too large'; end if;
  select p.id into pid from profiles p where p.email = _norm(p_email) and (
    p.device_token = p_device or exists (select 1 from confirms c where c.token = p_confirm and c.profile_id = p.id
      and c.device_token = p_device and c.expires_at > now()));
  if pid is null then return false; end if;
  insert into stat_events(profile_id, from_device, payload) values (pid, p_device, p_payload);
  return true;
end $$;

create or replace function public.save_match(p_device uuid, p_id text, p_players jsonb, p_data jsonb, p_finished timestamptz)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if octet_length(p_data::text) > 300000 then raise exception 'Match too large'; end if;
  insert into matches(id, device_token, players, data, finished_at) values (p_id, p_device, p_players, p_data, p_finished)
  on conflict (id) do update set data = excluded.data, finished_at = excluded.finished_at
    where matches.device_token = p_device;
  return true;
end $$;

create or replace function public.leaderboard(p_kind text, p_limit int default 50) returns jsonb
language sql security definer stable set search_path = public as
$$ select coalesce(jsonb_agg(x), '[]'::jsonb) from (
     select _public(p) x from profiles p where p.public_profile
       and (case when p_kind = 'cricket' then p.rcr else p.r01 end) is not null
     order by case when p_kind = 'cricket' then p.rcr else p.r01 end desc limit least(p_limit, 200)) s $$;

create or replace function public.send_feedback(p_body text, p_meta jsonb) returns void
language sql security definer set search_path = public as
$$ insert into feedback(body, meta) values (left(p_body, 4000), p_meta) $$;

-- ---------- permissions: functions only ----------
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.sign_up(uuid,text,text,text,text,text,boolean,jsonb), public.sign_in(uuid,text,text),
  public.sign_out(uuid), public.me(uuid), public.save_me(uuid,jsonb,int,int,text,boolean),
  public.change_pin(uuid,text,text), public.pull_events(uuid,bigint), public.find_player(text),
  public.confirm_player(uuid,text,text), public.push_event(uuid,text,uuid,jsonb),
  public.save_match(uuid,text,jsonb,jsonb,timestamptz), public.leaderboard(text,int),
  public.send_feedback(text,jsonb)
to anon, authenticated;
