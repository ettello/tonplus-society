-- v15: what the full review turned up on the club side.
-- Safe to run more than once, and safe for phones that are still on an older version of the app.

-- ---------- 1. match history that follows you ----------
-- Every finished match was already kept here, but nothing ever read it back. Now a match scored on someone else's phone,
-- or on your last phone, shows up in your own history. Other players' emails are never sent.
create index if not exists matches_players on public.matches using gin (players jsonb_path_ops);
create or replace function public.my_matches(p_device uuid, p_have text[] default '{}', p_after timestamptz default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare me profiles;
begin
  me := _me(p_device); if me.id is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(x order by at desc) from (
    select m.finished_at at, jsonb_build_object('id', m.id, 'at', m.finished_at, 'g', m.data->>'game', 'k', m.data->>'kind', 'w', m.data->'winner', 'h', m.data->'h',
      'acts', case when m.data->>'kind' = 'x01' then m.data->'acts' end,
      'p', (select jsonb_agg(jsonb_build_object('n', e->>'name', 'b', e->'bot', 'me', coalesce(e->>'email','') = me.email) order by o)
            from jsonb_array_elements(m.players) with ordinality z(e, o))) x
    from matches m
    where m.players @> jsonb_build_array(jsonb_build_object('email', me.email)) and m.finished_at is not null
      and (p_after is null or m.finished_at > p_after) and not (m.id = any(coalesce(p_have, '{}')))
    order by m.finished_at desc limit 40) t), '[]'::jsonb);
end $$;
revoke execute on function public.my_matches(uuid,text[],timestamptz) from public;
grant execute on function public.my_matches(uuid,text[],timestamptz) to anon, authenticated;

-- ---------- 2. deleting an account takes the name out of old matches ----------
-- Matches against other members stay on their records as "Former member". Matches only you were in are deleted.
create or replace function public._forget(v jsonb, k text, nm text, em text) returns jsonb
language plpgsql immutable set search_path = public as $$
begin
  if jsonb_typeof(v) = 'string' then
    if lower(v #>> '{}') = em then return 'null'::jsonb; end if;
    if v #>> '{}' = nm and k in ('name','who','win','players','members') then return '"Former member"'::jsonb; end if;
    return v;
  elsif jsonb_typeof(v) = 'array' then
    return (select coalesce(jsonb_agg(_forget(e, k, nm, em) order by o), '[]'::jsonb) from jsonb_array_elements(v) with ordinality z(e, o));
  elsif jsonb_typeof(v) = 'object' then
    return (select coalesce(jsonb_object_agg(j.key, _forget(j.value, j.key, nm, em)), '{}'::jsonb) from jsonb_each(v) j);
  end if;
  return v;
end $$;
create or replace function public._member_gone() returns trigger
language plpgsql security definer set search_path = public as $$
declare mine jsonb := jsonb_build_array(jsonb_build_object('email', old.email));
begin
  delete from matches m where m.players @> mine
    and not exists (select 1 from jsonb_array_elements(m.players) e where e->>'email' is not null and e->>'email' <> old.email);
  update matches m set players = _forget(m.players, 'players', old.name, old.email), data = _forget(m.data, '', old.name, old.email) where m.players @> mine;
  return old;
end $$;
revoke execute on function public._forget(jsonb,text,text,text), public._member_gone() from public, anon, authenticated;
drop trigger if exists member_gone on public.profiles;
create trigger member_gone before delete on public.profiles for each row execute function public._member_gone();

-- ---------- 3. nothing that looks like code gets into what friends see ----------
-- The part of your profile friends see, and the bot they can play, are written by your phone and drawn on theirs.
create or replace function public._clean(d jsonb) returns jsonb language sql immutable set search_path = public as
$$ select case when coalesce(d->>'pub','') ~ '[<>]' then d - 'pub' else d end - (case when coalesce(d->>'bot','') ~ '[<>]' then 'bot' else '' end) $$;
revoke execute on function public._clean(jsonb) from public, anon, authenticated;
create or replace function public.save_me(p_device uuid, p_data jsonb, p_r01 int default null, p_rcr int default null, p_crest text default null, p_public boolean default null)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if octet_length(p_data::text) > 500000 then raise exception 'Profile data too large'; end if;
  update profiles set data = _clean(p_data), r01 = coalesce(p_r01, r01), rcr = coalesce(p_rcr, rcr),
    crest = case when p_crest ~ '^[a-z0-9_-]{1,20}$' then p_crest else crest end, public_profile = coalesce(p_public, public_profile), updated_at = now()
  where device_token = p_device;
  return found;
end $$;

-- ---------- 4. limits, so nobody can fill the club's storage ----------
create or replace function public.sign_up(p_device uuid, p_email text, p_name text, p_pin text, p_country text, p_level text, p_marketing boolean, p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles;
begin
  if p_pin !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;
  if length(coalesce(p_email,'')) > 200 then raise exception 'Enter a valid email.'; end if;
  if octet_length(coalesce(p_data,'{}'::jsonb)::text) > 500000 then raise exception 'Profile data too large'; end if;
  if exists (select 1 from profiles where email = _norm(p_email)) then raise exception 'That email is already a member'; end if;
  if exists (select 1 from profiles where name_key = lower(trim(p_name))) then raise exception 'That name is taken'; end if;
  if (select count(*) from (select 1 from profiles where created_at > now() - interval '1 hour' limit 300) t) >= 300 then raise exception 'A lot of people are joining right now. Try again in an hour.'; end if;
  update profiles set device_token = null where device_token = p_device;   -- this device signs out of anyone else
  insert into profiles(email, name, country, pin_hash, device_token, level, marketing_opt_in, data)
  values (_norm(p_email), trim(p_name), case when p_country ~ '^[A-Z]{2}$' then p_country else 'US' end, crypt(p_pin, gen_salt('bf')),
          p_device, p_level, coalesce(p_marketing,false), _clean(coalesce(p_data,'{}'::jsonb)))
  returning * into p;
  return _public(p) || jsonb_build_object('data', p.data, 'level', p.level);
end $$;
create index if not exists matches_device on public.matches (device_token, created_at);
create index if not exists matches_created on public.matches (created_at);
create or replace function public.save_match(p_device uuid, p_id text, p_players jsonb, p_data jsonb, p_finished timestamptz)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if octet_length(p_data::text) > 300000 or octet_length(p_players::text) > 10000 or length(p_id) > 80 then raise exception 'Match too large'; end if;
  -- 120 an hour from one phone, and 300 an hour from phones the club has never met
  if (select count(*) from matches where device_token = p_device and created_at > now() - interval '1 hour') >= 120 then return false; end if;
  if not exists (select 1 from profiles where device_token = p_device) and not exists (select 1 from confirms where device_token = p_device)
     and (select count(*) from matches m where m.created_at > now() - interval '1 hour' and not exists (select 1 from profiles p where p.device_token = m.device_token)) >= 300 then return false; end if;
  insert into matches(id, device_token, players, data, finished_at) values (p_id, p_device, p_players, p_data, p_finished)
  on conflict (id) do update set data = excluded.data, finished_at = excluded.finished_at
    where matches.device_token = p_device;
  return true;
end $$;
create or replace function public.send_feedback(p_body text, p_meta jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from feedback where created_at > now() - interval '1 hour') >= 100 then raise exception 'Too many messages right now. Try again in an hour.'; end if;
  insert into feedback(body, meta) values (left(p_body, 4000), case when octet_length(p_meta::text) > 4000000 then (p_meta - 'imgs') || '{"note":"screenshots were too large"}' else p_meta end);
end $$;
create or replace function public.track(p_device uuid, p_counts jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare k text; v int; n int := 0;
begin
  if octet_length(coalesce(p_counts,'{}'::jsonb)::text) > 20000 then return; end if;
  if (select count(*) from (select 1 from usage_days where day = current_date limit 20000) t) < 20000 then
    insert into usage_days(day, device) values (current_date, p_device) on conflict do nothing; end if;
  for k, v in select key, least(greatest(value::int, 0), 500) from jsonb_each_text(coalesce(p_counts, '{}'::jsonb)) loop
    n := n + 1; exit when n > 40;
    if k ~ '^[a-z0-9_:+-]{1,40}$' and v > 0 then
      insert into usage_counts(day, kind, n) values (current_date, k, v)
      on conflict (day, kind) do update set n = usage_counts.n + excluded.n;
    end if;
  end loop;
end $$;

-- ---------- 5. "My level only" on the weekly board ----------
-- The level lives in the member's own data, so the board always came back without one and the filter hid everybody.
create or replace function public.board_get(p_device uuid, p_drill text, p_prev boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me profiles; w date := _week() - case when p_prev then 7 else 0 end;
begin
  me := _me(p_device);
  return jsonb_build_object('week', w, 'rows', coalesce((select jsonb_agg(x order by (x->>'pos')::int) from (
    select jsonb_build_object('pos', rank() over (order by case when p_drill = 'bobs' then -s.best else s.best end),
      'name', p.name, 'level', (select l from unnest(array[p.data#>>'{me,level}', p.level]) with ordinality z(l, o) where l in ('new','beginner','intermediate') order by o limit 1),
      'best', s.best, 'tries', s.tries, 'me', p.id = me.id) x
    from weekly_scores s join profiles p on p.id = s.profile_id
    where s.week = w and s.drill = p_drill and s.best is not null and (not p.board_hidden or p.id = me.id)
    order by case when p_drill = 'bobs' then -s.best else s.best end limit 100) t), '[]'::jsonb),
    'hidden', coalesce(me.board_hidden, false));
end $$;

-- ---------- 6. locks and housekeeping ----------
-- These four were only protected by row security. Close the door as well.
revoke all on public.errors, public.push_subs, public.usage_counts, public.usage_days from anon, authenticated;
-- Runs once a day from the app's clock: clears what nobody needs any more
create or replace function public.housekeep() returns void language plpgsql security definer set search_path = public as $$
begin
  delete from confirms where expires_at < now();
  delete from pin_attempts where at < now() - interval '2 days';
  delete from push_log where at < now() - interval '60 days';
  delete from errors where at < now() - interval '180 days';
  delete from usage_days where day < current_date - 400;
  -- stat updates a member's phone has already taken in
  delete from stat_events e using profiles p where p.id = e.profile_id and e.created_at < now() - interval '30 days'
    and e.id <= case when p.data->>'evCur' ~ '^[0-9]{1,15}$' then (p.data->>'evCur')::bigint else 0 end;
end $$;
revoke execute on function public.housekeep() from public, anon, authenticated;
grant execute on function public.housekeep() to service_role;

-- ---------- 7. putting a backup back ----------
-- The admin page saves everything in one locked file. This puts back what is missing. Nothing that is there now changes, except old
-- matches that say "Former member": if that member is coming back, they get their name back.
create or replace function public.backup_put(p_table text, p_rows jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare r jsonb; cols text; n int; put int := 0; top bigint;
begin
  if p_table <> all (array['profiles','friendships','matches','bot_games','bot_cards','duels','weekly_scores','board_state','friend_codes','stat_events','push_subs','feedback','usage_counts','usage_days'])
    then raise exception 'Not part of a backup: %', p_table; end if;
  for r in select x from jsonb_array_elements(p_rows) x loop
    -- that phone may be someone else's by now: the member comes back, signed out
    if p_table = 'profiles' and exists (select 1 from profiles where device_token = (r->>'device_token')::uuid) then r := r - 'device_token'; end if;
    select string_agg(quote_ident(attname), ',' order by attnum) into cols from pg_attribute
      where attrelid = format('public.%I', p_table)::regclass and attnum > 0 and not attisdropped and attgenerated = '' and r ? attname::text;
    continue when cols is null;
    begin
      execute format('insert into public.%1$I(%2$s) select %2$s from jsonb_populate_record(null::public.%1$I, $1) on conflict %3$s', p_table, cols,
        case when p_table = 'matches' then '(id) do update set players = excluded.players, data = excluded.data where matches.players @> ''[{"name":"Former member"}]''' else 'do nothing' end) using r;
      get diagnostics n = row_count; put := put + n;
    exception when foreign_key_violation then null; -- belongs to someone who isn't in the club
    end;
  end loop;
  -- carry on counting after the numbers that came back
  if p_table = 'profiles' then
    select coalesce(max(member_no), 0) into top from profiles;
    if top > (select last_value from profiles_member_no_seq) then perform setval('profiles_member_no_seq', top); end if;
    -- phones remember the last update they took in, so the next one has to come after it
    select coalesce(max(case when data->>'evCur' ~ '^[0-9]{1,15}$' then (data->>'evCur')::bigint end), 0) into top from profiles;
    if top > (select last_value from stat_events_id_seq) then perform setval('stat_events_id_seq', top + 10000); end if;
  elsif p_table = 'stat_events' then
    select coalesce(max(id), 0) into top from stat_events;
    if top > (select last_value from stat_events_id_seq) then perform setval('stat_events_id_seq', top); end if;
  elsif p_table = 'feedback' then
    select coalesce(max(id), 0) into top from feedback;
    if top > (select last_value from feedback_id_seq) then perform setval('feedback_id_seq', top); end if;
  end if;
  return put;
end $$;
revoke execute on function public.backup_put(text,jsonb) from public, anon, authenticated;
grant execute on function public.backup_put(text,jsonb) to service_role;
