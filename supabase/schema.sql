-- Ton+ Society database (Supabase / Postgres)
-- Identity model: each device signs in anonymously; a member "claims" their profile on that device
-- with email + 4-digit PIN. Claiming moves the profile to the new device (one device at a time).
-- Joining someone else's match with your PIN creates a confirm token on that device (valid ~12h),
-- without moving your profile.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  owner_uid uuid unique,                       -- auth.uid() of the one device signed in as this member
  email text not null unique check (email = lower(email)),
  name text not null,
  name_key text generated always as (lower(name)) stored unique,
  nickname text,
  country char(2) not null,
  member_no serial unique,
  pin_hash text not null,                      -- crypt(pin, gen_salt('bf'))
  crest text not null default 'shield',
  public_profile boolean not null default true,
  marketing_opt_in boolean not null default false,
  doubles_tracking boolean not null default true,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.ratings (
  profile_id uuid references public.profiles(id) on delete cascade,
  kind text check (kind in ('x01','cricket','battle','puzzle')),
  rating int not null default 1000,
  games int not null default 0,
  placement_sum int not null default 0,        -- first 5 rated games
  last_played timestamptz,
  primary key (profile_id, kind)
);

create table public.matches (
  id uuid primary key,                         -- created on the device, so offline matches keep their id
  game text not null,                          -- '501','301','cricket','killer','chicago'
  config jsonb not null,                       -- format, legs, sets, din, handicap, custom start
  rated boolean not null,
  scored_on uuid,                              -- device auth uid
  started_at timestamptz not null,
  finished_at timestamptz,
  acts jsonb not null,                         -- full turn log, so stats can be rebuilt
  result jsonb,                                -- winner, legs, per-player stats
  deleted_at timestamptz,                      -- error deletions (within 24h, needs other PIN)
  synced_at timestamptz not null default now()
);

create table public.match_players (
  match_id uuid references public.matches(id) on delete cascade,
  seat int not null,
  side int not null,
  profile_id uuid references public.profiles(id),   -- null = guest or bot
  guest_name text,
  bot_level int,
  rating_kind text,
  rating_before int, rating_after int,
  primary key (match_id, seat)
);

create table public.drill_sessions (
  id uuid primary key,
  profile_id uuid references public.profiles(id) on delete cascade,
  drill text not null,                         -- gate, treble, pz, nine, cc, ladder, atd, bobs
  value numeric not null,
  label text,
  detail jsonb,
  played_at timestamptz not null
);

create table public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete cascade,
  label text not null,
  at timestamptz not null default now()
);

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  from_profile uuid references public.profiles(id) on delete cascade,
  kind text not null default 'checkout10',
  numbers int[] not null,
  from_result jsonb,
  expires_at timestamptz not null default now() + interval '48 hours',
  created_at timestamptz not null default now()
);
create table public.challenge_entries (
  challenge_id uuid references public.challenges(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete cascade,
  result jsonb not null,
  played_at timestamptz not null default now(),
  primary key (challenge_id, profile_id)
);

create table public.daily_challenge (
  day date primary key,
  numbers int[] not null
);
create table public.daily_entries (
  day date references public.daily_challenge(day),
  profile_id uuid references public.profiles(id) on delete cascade,
  practice_used int not null default 0,
  result jsonb,                                -- the one real attempt
  primary key (day, profile_id)
);

create table public.achievements (
  profile_id uuid references public.profiles(id) on delete cascade,
  code text not null,
  tier int not null default 1,
  earned_at timestamptz not null default now(),
  primary key (profile_id, code, tier)
);

create table public.device_confirms (           -- "PIN once for the night" on a host device
  device_uid uuid not null,
  profile_id uuid references public.profiles(id) on delete cascade,
  expires_at timestamptz not null,
  primary key (device_uid, profile_id)
);

create table public.pin_attempts (              -- sign-in throttle: ~10 per hour per account
  profile_id uuid references public.profiles(id) on delete cascade,
  device_uid uuid,
  ok boolean not null,
  at timestamptz not null default now()
);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  body text not null,
  device text,
  created_at timestamptz not null default now()
);

create table public.events (                    -- privacy-friendly usage counts
  name text not null,
  day date not null default current_date,
  n int not null default 1,
  primary key (name, day)
);

-- ---------- functions (security definer: PINs are never readable by clients) ----------

create or replace function public.my_profile_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from profiles where owner_uid = auth.uid() and deleted_at is null
$$;

create or replace function public.sign_up(p_email text, p_name text, p_pin text, p_country text, p_marketing boolean)
returns uuid language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  if p_pin !~ '^\d{4}$' then raise exception 'PIN must be 4 digits'; end if;
  insert into profiles(owner_uid,email,name,country,pin_hash,marketing_opt_in)
  values (auth.uid(), lower(trim(p_email)), trim(p_name), upper(p_country), crypt(p_pin, gen_salt('bf')), coalesce(p_marketing,false))
  returning id into pid;
  insert into ratings(profile_id,kind) select pid,k from unnest(array['x01','cricket','battle','puzzle']) k;
  return pid;
end $$;

-- Throttled PIN check shared by sign-in and match confirm.
create or replace function public._pin_ok(p_email text, p_pin text) returns uuid
language plpgsql security definer set search_path = public as $$
declare pr profiles; fails int;
begin
  select * into pr from profiles where email = lower(trim(p_email)) and deleted_at is null;
  if pr.id is null then return null; end if;
  select count(*) into fails from pin_attempts where profile_id = pr.id and not ok and at > now() - interval '1 hour';
  if fails >= 10 then raise exception 'Too many tries. Try again later.'; end if;
  if pr.pin_hash = crypt(p_pin, pr.pin_hash) then
    insert into pin_attempts(profile_id,device_uid,ok) values (pr.id, auth.uid(), true); return pr.id;
  end if;
  insert into pin_attempts(profile_id,device_uid,ok) values (pr.id, auth.uid(), false); return null;
end $$;

-- Sign in on this device: moves the member to this device (old device is signed out).
create or replace function public.sign_in(p_email text, p_pin text) returns uuid
language plpgsql security definer set search_path = public as $$
declare pid uuid := _pin_ok(p_email, p_pin);
begin
  if pid is null then return null; end if;
  update profiles set owner_uid = auth.uid() where id = pid;
  return pid;
end $$;

-- Confirm into a match on this (host) device for the night. Does not sign the member in.
create or replace function public.confirm_player(p_email text, p_pin text) returns uuid
language plpgsql security definer set search_path = public as $$
declare pid uuid := _pin_ok(p_email, p_pin);
begin
  if pid is null then return null; end if;
  insert into device_confirms values (auth.uid(), pid, now() + interval '12 hours')
  on conflict (device_uid, profile_id) do update set expires_at = excluded.expires_at;
  return pid;
end $$;

create or replace function public.change_pin(p_new text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_new !~ '^\d{4}$' then raise exception 'PIN must be 4 digits'; end if;
  update profiles set pin_hash = crypt(p_new, gen_salt('bf')) where owner_uid = auth.uid();
end $$;

-- Public player badge (search by email in the player picker).
create or replace function public.find_player(p_email text)
returns table(id uuid, name text, nickname text, member_no int, crest text, country char(2), x01 int, cricket int)
language sql stable security definer set search_path = public as $$
  select p.id, p.name, p.nickname, p.member_no, p.crest, p.country,
    (select rating from ratings where profile_id=p.id and kind='x01'),
    (select rating from ratings where profile_id=p.id and kind='cricket')
  from profiles p where p.email = lower(trim(p_email)) and p.deleted_at is null
$$;

-- ---------- row level security ----------
alter table profiles enable row level security;
alter table ratings enable row level security;
alter table matches enable row level security;
alter table match_players enable row level security;
alter table drill_sessions enable row level security;
alter table bookmarks enable row level security;
alter table challenges enable row level security;
alter table challenge_entries enable row level security;
alter table daily_challenge enable row level security;
alter table daily_entries enable row level security;
alter table achievements enable row level security;
alter table device_confirms enable row level security;
alter table pin_attempts enable row level security;
alter table feedback enable row level security;
alter table events enable row level security;

-- Public reads (ranks and averages are public by default)
create policy "public profiles" on profiles for select using (public_profile and deleted_at is null or owner_uid = auth.uid());
create policy "public ratings" on ratings for select using (true);
create policy "own profile update" on profiles for update using (owner_uid = auth.uid());

-- Matches: readable by anyone who played in them; written by the scoring device
create policy "match read" on matches for select using (
  scored_on = auth.uid() or exists (select 1 from match_players mp where mp.match_id = id and mp.profile_id = my_profile_id()));
create policy "match write" on matches for insert with check (scored_on = auth.uid());
create policy "match update" on matches for update using (scored_on = auth.uid());
create policy "mp read" on match_players for select using (true);
create policy "mp write" on match_players for insert with check (
  exists (select 1 from matches m where m.id = match_id and m.scored_on = auth.uid()));

create policy "own drills" on drill_sessions for all using (profile_id = my_profile_id()) with check (profile_id = my_profile_id());
create policy "own bookmarks" on bookmarks for all using (profile_id = my_profile_id()) with check (profile_id = my_profile_id());
create policy "challenge read" on challenges for select using (true);
create policy "challenge create" on challenges for insert with check (from_profile = my_profile_id());
create policy "entry read" on challenge_entries for select using (true);
create policy "entry write" on challenge_entries for insert with check (profile_id = my_profile_id());
create policy "daily read" on daily_challenge for select using (true);
create policy "daily entries read" on daily_entries for select using (true);
create policy "daily entries write" on daily_entries for all using (profile_id = my_profile_id()) with check (profile_id = my_profile_id());
create policy "achievements read" on achievements for select using (true);
create policy "feedback write" on feedback for insert with check (true);
-- device_confirms, pin_attempts, events: no client policies (functions only)
