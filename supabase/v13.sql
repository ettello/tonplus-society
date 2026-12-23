-- v13: friend bots. Additive; safe to run more than once. Nothing existing is changed.
-- bot_games: one row each time someone finishes a match against a friend's bot (feeds that bot's running record).
-- bot_cards: the card you can send afterwards. Lines are picked from a fixed list in the app, so no free text is stored.
create table if not exists public.bot_games (
  id uuid primary key,
  owner uuid not null references public.profiles(id) on delete cascade,
  player uuid not null references public.profiles(id) on delete cascade,
  game text not null check (game in ('301','501','cricket')),
  bot_won boolean not null,
  score text not null check (score ~ '^[0-9]{1,2}-[0-9]{1,2}$'),
  me_avg numeric(5,2), bot_avg numeric(5,2),
  at timestamptz not null default now(),
  check (owner <> player)
);
create index if not exists bot_games_owner on public.bot_games(owner, at desc);
create index if not exists bot_games_player on public.bot_games(player, at desc);
create table if not exists public.bot_cards (
  id uuid primary key references public.bot_games(id) on delete cascade,
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  line smallint not null check (line between 0 and 9),
  reply smallint check (reply between 0 and 9),
  to_done boolean not null default false,
  from_done boolean not null default false,
  created_at timestamptz not null default now(),
  replied_at timestamptz
);
create index if not exists bot_cards_to on public.bot_cards(to_id, created_at desc);
create index if not exists bot_cards_from on public.bot_cards(from_id, created_at desc);
alter table public.bot_games enable row level security;
alter table public.bot_cards enable row level security;
revoke all on public.bot_games, public.bot_cards from anon, authenticated;

create or replace function public._friends(p_a uuid, p_b uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from friendships where a = least(p_a, p_b) and b = greatest(p_a, p_b) and status = 'ok') $$;

-- Everything friend bots need in one call: friends' play profiles and records, my own bot's record, and cards waiting for me.
-- A play profile only comes back for friends, and only while its owner has it switched on (the app then leaves it out of their data).
create or replace function public.bot_sync(p_device uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare me profiles;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  return jsonb_build_object(
    'bots', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'bot', o.data->'bot',
        'w', (select count(*) from bot_games g where g.owner = o.id and g.bot_won), 'l', (select count(*) from bot_games g where g.owner = o.id and not g.bot_won)))
      from friendships f join profiles o on o.id = case when f.a = me.id then f.b else f.a end
      where me.id in (f.a, f.b) and f.status = 'ok' and jsonb_typeof(o.data->'bot') = 'object'), '[]'::jsonb),
    'mine', jsonb_build_object('w', (select count(*) from bot_games g where g.owner = me.id and g.bot_won), 'l', (select count(*) from bot_games g where g.owner = me.id and not g.bot_won),
      'last', coalesce((select jsonb_agg(x) from (select jsonb_build_object('n', p.name, 'w', g.bot_won, 'g', g.game, 's', g.score, 'at', g.at) x
        from bot_games g join profiles p on p.id = g.player where g.owner = me.id order by g.at desc limit 5) t), '[]'::jsonb)),
    'cards', coalesce((select jsonb_agg(x) from (select jsonb_build_object('id', c.id, 'in', c.to_id = me.id, 'n', p.name, 'pid', p.id, 'w', g.bot_won, 'g', g.game, 's', g.score, 'a', g.me_avg, 'b', g.bot_avg,
          'line', c.line, 'reply', c.reply, 'at', coalesce(c.replied_at, c.created_at)) x
        from bot_cards c join bot_games g on g.id = c.id join profiles p on p.id = case when c.to_id = me.id then c.from_id else c.to_id end
        where c.created_at > now() - interval '14 days' and ((c.to_id = me.id and not c.to_done) or (c.from_id = me.id and c.reply is not null and not c.from_done))
        order by coalesce(c.replied_at, c.created_at) desc limit 10) t), '[]'::jsonb));
end $$;

-- p_id is made on the phone, so a result sent twice (bad signal) only counts once
create or replace function public.bot_result(p_device uuid, p_id uuid, p_owner uuid, p_game text, p_bot_won boolean, p_score text, p_me numeric default null, p_bot numeric default null) returns boolean
language plpgsql security definer set search_path = public as $$
declare me profiles;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  if not _friends(me.id, p_owner) then raise exception 'Not friends'; end if;
  if (select count(*) from bot_games where player = me.id and at > now() - interval '1 day') >= 100 then return false; end if;
  insert into bot_games(id, owner, player, game, bot_won, score, me_avg, bot_avg) values (p_id, p_owner, me.id, p_game, p_bot_won, p_score, least(greatest(p_me,0),200), least(greatest(p_bot,0),200)) on conflict (id) do nothing;
  return true;
end $$;

-- One card per match, to the owner of the bot you just played, 5 a day per friend
create or replace function public.bot_card(p_device uuid, p_id uuid, p_line int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me profiles; g bot_games;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  select * into g from bot_games where id = p_id and player = me.id;
  if g.id is null then raise exception 'That match hasn''t reached the club yet. Try again in a minute.'; end if;
  if not _friends(me.id, g.owner) then raise exception 'Not friends'; end if;
  if exists(select 1 from bot_cards where id = p_id) then return jsonb_build_object('status','already'); end if;
  if (select count(*) from bot_cards where from_id = me.id and to_id = g.owner and created_at > now() - interval '1 day') >= 5 then raise exception 'That''s 5 cards today. Give them a chance to answer.'; end if;
  insert into bot_cards(id, from_id, to_id, line) values (p_id, me.id, g.owner, p_line) on conflict (id) do nothing;
  return jsonb_build_object('status','sent');
end $$;

create or replace function public.bot_reply(p_device uuid, p_id uuid, p_line int) returns boolean
language plpgsql security definer set search_path = public as $$
declare me profiles; c bot_cards;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  select * into c from bot_cards where id = p_id and to_id = me.id for update;
  if c.id is null then return false; end if;
  if c.reply is not null then return true; end if;
  if not _friends(me.id, c.from_id) then raise exception 'Not friends'; end if;
  update bot_cards set reply = p_line, replied_at = now(), to_done = true where id = p_id;
  return true;
end $$;

create or replace function public.bot_card_done(p_device uuid, p_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare me profiles;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  update bot_cards set to_done = to_done or to_id = me.id, from_done = from_done or from_id = me.id where id = p_id and me.id in (from_id, to_id);
  return found;
end $$;

revoke execute on function public._friends(uuid,uuid) from public, anon, authenticated;
revoke execute on function public.bot_sync(uuid), public.bot_result(uuid,uuid,uuid,text,boolean,text,numeric,numeric), public.bot_card(uuid,uuid,int), public.bot_reply(uuid,uuid,int), public.bot_card_done(uuid,uuid) from public;
grant execute on function public.bot_sync(uuid), public.bot_result(uuid,uuid,uuid,text,boolean,text,numeric,numeric), public.bot_card(uuid,uuid,int), public.bot_reply(uuid,uuid,int), public.bot_card_done(uuid,uuid) to anon, authenticated;
notify pgrst, 'reload schema';
