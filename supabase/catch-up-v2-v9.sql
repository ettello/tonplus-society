-- Ton+ Society · CATCH-UP: everything from v2 to v9 in one file. Safe to run even if some parts are already in.
-- Paste into Supabase → SQL Editor → New query → Run.

-- ===== v2 =====
-- Ton+ Society · database v2 add-on. Paste into Supabase → SQL Editor → Run (after v1).
-- Lets a host device (e.g. the bar iPad) create a brand-new member for someone at the board,
-- without signing that device in as them. Returns a 12h confirm token like confirm_player.
create or replace function public.create_player(p_device uuid, p_email text, p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles; t uuid;
begin
  if p_pin !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;
  if exists (select 1 from profiles where email = _norm(p_email)) then raise exception 'That email is already a member'; end if;
  if exists (select 1 from profiles where name_key = lower(trim(p_name))) then raise exception 'That name is taken'; end if;
  insert into profiles(email, name, pin_hash) values (_norm(p_email), trim(p_name), crypt(p_pin, gen_salt('bf'))) returning * into p;
  insert into confirms(profile_id, device_token) values (p.id, p_device) returning token into t;
  return _public(p) || jsonb_build_object('confirm', t);
end $$;
revoke execute on function public.create_player(uuid,text,text,text) from public;
grant execute on function public.create_player(uuid,text,text,text) to anon, authenticated;

-- ===== v3 =====
-- Ton+ Society · database v3 add-on. Paste into Supabase → SQL Editor → Run (after v1 and v2).
-- Wrong-PIN lockouts now apply per device: 10 wrong PINs from one device locks only that
-- device for the hour, so nobody can lock a member out by guessing from their own phone.
alter table public.pin_attempts add column if not exists device uuid;
create index if not exists pin_attempts_dev on public.pin_attempts (email, device, at);

create or replace function public._pin_check2(p_email text, p_pin text, p_device uuid) returns public.profiles
language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles; fails int;
begin
  if p_pin !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;
  select count(*) into fails from pin_attempts where email = _norm(p_email) and device is not distinct from p_device
    and not ok and at > now() - interval '1 hour';
  if fails >= 10 then raise exception 'Too many wrong PINs on this device. Try again in an hour.'; end if;
  select * into p from profiles where email = _norm(p_email);
  if p.id is null then raise exception 'No member with that email'; end if;
  if p.pin_hash <> crypt(p_pin, p.pin_hash) then
    insert into pin_attempts(email, ok, device) values (_norm(p_email), false, p_device);
    return null;
  end if;
  insert into pin_attempts(email, ok, device) values (_norm(p_email), true, p_device);
  return p;
end $$;

create or replace function public.sign_in(p_device uuid, p_email text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles;
begin
  p := _pin_check2(p_email, p_pin, p_device);
  if p.id is null then return jsonb_build_object('error','Wrong PIN'); end if;
  update profiles set device_token = null where device_token = p_device and id <> p.id;
  update profiles set device_token = p_device, updated_at = now() where id = p.id returning * into p;
  return _public(p) || jsonb_build_object('data', p.data, 'level', p.level);
end $$;

create or replace function public.confirm_player(p_device uuid, p_email text, p_pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles; t uuid;
begin
  p := _pin_check2(p_email, p_pin, p_device);
  if p.id is null then return jsonb_build_object('error','Wrong PIN'); end if;
  delete from confirms where expires_at < now();
  insert into confirms(profile_id, device_token) values (p.id, p_device) returning token into t;
  return _public(p) || jsonb_build_object('confirm', t);
end $$;

create or replace function public.change_pin(p_device uuid, p_old text, p_new text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles;
begin
  select * into p from profiles where device_token = p_device;
  if p.id is null then raise exception 'Not signed in'; end if;
  if (_pin_check2(p.email, p_old, p_device)).id is null then return false; end if;
  if p_new !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;
  update profiles set pin_hash = crypt(p_new, gen_salt('bf')) where id = p.id;
  return true;
end $$;

revoke execute on function public._pin_check2(text,text,uuid) from public, anon, authenticated;
-- old per-account check is no longer used by any function
revoke execute on function public._pin_check(text,text) from public, anon, authenticated;

-- ===== v4 =====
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

-- ===== v5 =====
-- Ton+ Society · database v5 add-on: delete a mis-scored match record (only the device that saved it).
-- Paste into Supabase → SQL Editor → New query → Run.
create or replace function public.delete_match(p_device uuid, p_id text) returns boolean
language sql security definer set search_path = public as
$$ with d as (delete from matches where id = p_id and device_token = p_device returning 1) select exists(select 1 from d) $$;
revoke execute on function public.delete_match(uuid,text) from public;
grant execute on function public.delete_match(uuid,text) to anon, authenticated;

-- ===== v6 =====
-- Ton+ Society · database v6 add-on: push notification subscriptions.
-- Paste into Supabase → SQL Editor → New query → Run.
create table if not exists public.push_subs (
  device uuid primary key,
  profile_id uuid references public.profiles(id) on delete cascade,
  sub jsonb not null,
  tz text not null default 'America/New_York',
  remind_hour int check (remind_hour between 0 and 23),
  recap boolean not null default true,
  last_remind date,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;

-- Save this device's subscription for whoever is signed in on it
create or replace function public.save_push(p_device uuid, p_sub jsonb, p_tz text, p_remind int, p_recap boolean) returns boolean
language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  select id into pid from profiles where device_token = p_device;
  if pid is null then return false; end if;
  if octet_length(p_sub::text) > 4000 then raise exception 'Subscription too large'; end if;
  insert into push_subs(device, profile_id, sub, tz, remind_hour, recap) values (p_device, pid, p_sub, coalesce(nullif(p_tz,''),'America/New_York'), p_remind, coalesce(p_recap,true))
  on conflict (device) do update set profile_id = excluded.profile_id, sub = excluded.sub, tz = excluded.tz, remind_hour = excluded.remind_hour, recap = excluded.recap;
  return true;
end $$;
create or replace function public.delete_push(p_device uuid) returns void
language sql security definer set search_path = public as $$ delete from push_subs where device = p_device $$;
revoke execute on function public.save_push(uuid,jsonb,text,int,boolean), public.delete_push(uuid) from public;
grant execute on function public.save_push(uuid,jsonb,text,int,boolean), public.delete_push(uuid) to anon, authenticated;

-- ===== v7 =====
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

-- ===== v8 =====
-- Ton+ Society · database v8 add-on: score duels + weekly leaderboard.
-- Paste into Supabase → SQL Editor → New query → Run. Safe to run more than once.

-- ---------- duels: same drill, same numbers, 3 days to play ----------
create table if not exists public.duels (
  id uuid primary key default gen_random_uuid(),
  drill text not null check (drill in ('bobs','cc')),
  seed int not null,
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '3 days',
  from_score int, to_score int,          -- Bob's 27: points (higher wins). Checkout: total darts (lower wins)
  tb_seed int, tb_from int, tb_to int,   -- tiebreak: same checkout, fewest darts
  status text not null default 'open' check (status in ('open','tiebreak','done','expired')),
  winner uuid,
  warned boolean not null default false
);
create index if not exists duels_from on public.duels(from_id);
create index if not exists duels_to on public.duels(to_id);
alter table public.duels enable row level security;

create or replace function public._me(p_device uuid) returns public.profiles
language sql stable security definer set search_path = public as
$$ select * from profiles where device_token = p_device $$;

create or replace function public.duel_create(p_device uuid, p_email text, p_drill text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me profiles; them profiles; d duels;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  select * into them from profiles where email = lower(trim(p_email));
  if them.id is null then raise exception 'No member with that email yet. Send them the invite link first.'; end if;
  if them.id = me.id then raise exception 'Pick someone other than yourself.'; end if;
  if p_drill not in ('bobs','cc') then raise exception 'Unknown drill'; end if;
  if (select count(*) from duels where from_id = me.id and status in ('open','tiebreak') and expires_at > now()) >= 10 then
    raise exception 'You have 10 open duels. Finish some first.'; end if;
  insert into duels(drill, seed, from_id, to_id) values (p_drill, floor(random()*2000000000)::int, me.id, them.id) returning * into d;
  return jsonb_build_object('id', d.id, 'seed', d.seed, 'to', them.name);
end $$;

-- settle a duel once both scores (or tiebreak darts) are in
create or replace function public._duel_settle(d duels) returns duels
language plpgsql security definer set search_path = public as $$
declare a int; b int;
begin
  if d.status = 'open' and d.from_score is not null and d.to_score is not null then
    a := d.from_score; b := d.to_score;
    if a = b then d.status := 'tiebreak'; d.tb_seed := floor(random()*2000000000)::int; d.tb_from := null; d.tb_to := null; d.expires_at := greatest(d.expires_at, now() + interval '1 day');
    else d.status := 'done'; d.winner := case when (d.drill = 'bobs') = (a > b) then d.from_id else d.to_id end; end if;
  elsif d.status = 'tiebreak' and d.tb_from is not null and d.tb_to is not null then
    if d.tb_from = d.tb_to then d.tb_seed := floor(random()*2000000000)::int; d.tb_from := null; d.tb_to := null;
    else d.status := 'done'; d.winner := case when d.tb_from < d.tb_to then d.from_id else d.to_id end; end if;
  end if;
  update duels set status = d.status, winner = d.winner, tb_seed = d.tb_seed, tb_from = d.tb_from, tb_to = d.tb_to, expires_at = d.expires_at where id = d.id;
  return d;
end $$;

create or replace function public.duel_submit(p_device uuid, p_id uuid, p_score int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me profiles; d duels; mine text;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  select * into d from duels where id = p_id for update;
  if d.id is null or me.id not in (d.from_id, d.to_id) then raise exception 'Duel not found'; end if;
  if d.expires_at < now() and d.status in ('open','tiebreak') then update duels set status = 'expired' where id = d.id; raise exception 'This duel has expired.'; end if;
  if p_score < -2000 or p_score > 2000 then raise exception 'Bad score'; end if;
  if d.status = 'open' then
    if me.id = d.from_id then if d.from_score is not null then raise exception 'Already played'; end if; d.from_score := p_score;
    else if d.to_score is not null then raise exception 'Already played'; end if; d.to_score := p_score; end if;
    update duels set from_score = d.from_score, to_score = d.to_score where id = d.id;
  elsif d.status = 'tiebreak' then
    if me.id = d.from_id then if d.tb_from is not null then raise exception 'Already played'; end if; d.tb_from := p_score;
    else if d.tb_to is not null then raise exception 'Already played'; end if; d.tb_to := p_score; end if;
    update duels set tb_from = d.tb_from, tb_to = d.tb_to where id = d.id;
  else raise exception 'This duel is finished.'; end if;
  d := _duel_settle(d);
  return jsonb_build_object('status', d.status, 'won', d.winner = me.id, 'tb_seed', d.tb_seed);
end $$;

create or replace function public.duel_list(p_device uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me profiles;
begin
  me := _me(p_device); if me.id is null then return '[]'::jsonb; end if;
  update duels set status = 'expired' where status in ('open','tiebreak') and expires_at < now() and me.id in (from_id, to_id);
  return coalesce((select jsonb_agg(x order by x->>'created_at' desc) from (
    select jsonb_build_object('id', d.id, 'drill', d.drill, 'seed', d.seed, 'status', d.status, 'created_at', d.created_at, 'expires_at', d.expires_at,
      'mine_first', d.from_id = me.id, 'them', o.name,
      'my_score', case when d.from_id = me.id then d.from_score else d.to_score end,
      -- their score stays hidden until you've played too
      'their_score', case when (case when d.from_id = me.id then d.from_score else d.to_score end) is null then null
                          else case when d.from_id = me.id then d.to_score else d.from_score end end,
      'their_played', (case when d.from_id = me.id then d.to_score else d.from_score end) is not null,
      'tb_seed', d.tb_seed, 'my_tb', case when d.from_id = me.id then d.tb_from else d.tb_to end,
      'won', case when d.status = 'done' then d.winner = me.id end) x
    from duels d join profiles o on o.id = case when d.from_id = me.id then d.to_id else d.from_id end
    where me.id in (d.from_id, d.to_id) and d.created_at > now() - interval '30 days' limit 40) t), '[]'::jsonb);
end $$;

-- ---------- weekly leaderboard: best of 3 tries, resets Monday 12am Eastern ----------
create table if not exists public.weekly_scores (
  week date not null,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  drill text not null check (drill in ('bobs','cc')),
  tries int not null default 0,
  best int,
  primary key (week, profile_id, drill)
);
alter table public.weekly_scores enable row level security;
alter table public.profiles add column if not exists board_hidden boolean not null default false;

create or replace function public._week(t timestamptz default now()) returns date
language sql stable as $$ select date_trunc('week', t at time zone 'America/New_York')::date $$;

create or replace function public.board_submit(p_device uuid, p_drill text, p_score int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me profiles; w date := _week(); r weekly_scores; better boolean;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  if p_drill not in ('bobs','cc') then raise exception 'Unknown drill'; end if;
  if p_score < -2000 or p_score > 2000 then raise exception 'Bad score'; end if;
  insert into weekly_scores(week, profile_id, drill) values (w, me.id, p_drill) on conflict do nothing;
  select * into r from weekly_scores where week = w and profile_id = me.id and drill = p_drill for update;
  if r.tries >= 3 then raise exception 'You''ve used your 3 tries this week.'; end if;
  better := r.best is null or (p_drill = 'bobs' and p_score > r.best) or (p_drill = 'cc' and p_score < r.best);
  update weekly_scores set tries = tries + 1, best = case when better then p_score else best end where week = w and profile_id = me.id and drill = p_drill;
  return jsonb_build_object('tries_left', 2 - r.tries, 'best', case when better then p_score else r.best end, 'improved', better);
end $$;

create or replace function public.board_get(p_device uuid, p_drill text, p_prev boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me profiles; w date := _week() - case when p_prev then 7 else 0 end;
begin
  me := _me(p_device);
  return jsonb_build_object('week', w, 'rows', coalesce((select jsonb_agg(x order by (x->>'pos')::int) from (
    select jsonb_build_object('pos', rank() over (order by case when p_drill = 'bobs' then -s.best else s.best end),
      'name', p.name, 'level', p.level, 'best', s.best, 'tries', s.tries, 'me', p.id = me.id) x
    from weekly_scores s join profiles p on p.id = s.profile_id
    where s.week = w and s.drill = p_drill and s.best is not null and (not p.board_hidden or p.id = me.id)
    order by case when p_drill = 'bobs' then -s.best else s.best end limit 100) t), '[]'::jsonb),
    'hidden', coalesce(me.board_hidden, false));
end $$;

create or replace function public.board_hide(p_device uuid, p_hidden boolean) returns void
language sql security definer set search_path = public as
$$ update profiles set board_hidden = p_hidden where device_token = p_device $$;

-- weeks this member finished first (for the champ badge)
create or replace function public.board_wins(p_device uuid) returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from (
    select s.week, s.drill, s.profile_id, rank() over (partition by s.week, s.drill order by case when s.drill = 'bobs' then -s.best else s.best end) rk
    from weekly_scores s where s.best is not null and s.week < _week()) t
  where rk = 1 and profile_id = (select id from profiles where device_token = p_device) $$;

revoke all on function public._me(uuid), public._duel_settle(public.duels) from public, anon, authenticated;
grant execute on function public.duel_create(uuid,text,text), public.duel_submit(uuid,uuid,int), public.duel_list(uuid),
  public.board_submit(uuid,text,int), public.board_get(uuid,text,boolean), public.board_hide(uuid,boolean), public.board_wins(uuid) to anon, authenticated;

-- ---------- notification bookkeeping (server only) ----------
create table if not exists public.board_state (week date not null, drill text not null, top3 uuid[] not null default '{}', primary key (week, drill));
create table if not exists public.push_log (id bigserial primary key, profile_id uuid not null references public.profiles(id) on delete cascade, kind text not null, at timestamptz not null default now());
create index if not exists push_log_p on public.push_log(profile_id, at);
alter table public.board_state enable row level security;
alter table public.push_log enable row level security;
revoke all on public.board_state, public.push_log, public.duels, public.weekly_scores from anon, authenticated;

-- one line naming last week's winners, for the Monday recap ("Board champs: Al (Bob's 27), Bo (Checkout).")
create or replace function public.board_champs_last() returns text
language sql stable security definer set search_path = public as $$
  select case when count(*) = 0 then null else 'Last week''s champs: ' || string_agg(name || ' (' || case drill when 'bobs' then 'Bob''s 27' else 'Checkout' end || ')', ', ') || '.' end
  from (select p.name, s.drill, rank() over (partition by s.drill order by case when s.drill = 'bobs' then -s.best else s.best end) rk
        from weekly_scores s join profiles p on p.id = s.profile_id where s.week = _week() - 7 and s.best is not null and not p.board_hidden) t where rk = 1 $$;
revoke all on function public.board_champs_last() from public, anon, authenticated;
grant execute on function public.board_champs_last(), public._week(timestamptz) to service_role;

-- ===== v9 =====
-- Ton+ Society · database v9 add-on: tester accounts + "Delete my account".
-- Paste into Supabase → SQL Editor → New query → Run. Safe to run more than once.
alter table public.profiles add column if not exists tester boolean not null default false;

-- what this device's member can see (testers get new features early)
create or replace function public.my_flags(p_device uuid) returns jsonb
language sql stable security definer set search_path = public as
$$ select jsonb_build_object('tester', coalesce((select tester from profiles where device_token = p_device), false)) $$;

-- the member deletes their own account with their PIN. Matches others played with them stay on the
-- other players' records (shown as "Former member"); everything tied to this profile is removed.
create or replace function public.delete_me(p_device uuid, p_pin text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare me profiles;
begin
  select * into me from profiles where device_token = p_device;
  if me.id is null then raise exception 'Sign in first'; end if;
  if me.pin_hash <> crypt(p_pin, me.pin_hash) then raise exception 'That PIN is not right.'; end if;
  delete from profiles where id = me.id;
  return true;
end $$;
grant execute on function public.my_flags(uuid), public.delete_me(uuid,text) to anon, authenticated;

notify pgrst, 'reload schema';

notify pgrst, 'reload schema';
select 'Catch-up done' as result;
