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
