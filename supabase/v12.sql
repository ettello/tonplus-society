-- v12: friend codes (QR + link), cancelling a request, whole-club leaderboard. Additive; safe to run more than once.
alter table public.friendships add column if not exists hidden boolean not null default false; -- sender cancelled a request that had been declined

create table if not exists public.friend_codes (
  code text primary key,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('qr','link')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists friend_codes_p on public.friend_codes(profile_id, kind);
alter table public.friend_codes enable row level security;
revoke all on public.friend_codes from anon, authenticated;

-- 8 characters, no look-alikes (0/O, 1/I/L)
create or replace function public._fcode() returns text language sql volatile set search_path = public, extensions as
$$ select string_agg(substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 1 + (get_byte(b, i) % 31), 1), '') from (select gen_random_bytes(8) b) x, generate_series(0, 7) i $$;

-- qr: a fresh code good for 10 minutes. link: one code good for 7 days; p_new makes a new one and switches the old one off
create or replace function public.friend_code(p_device uuid, p_kind text, p_new boolean default false) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me profiles; c friend_codes;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  if p_kind not in ('qr','link') then raise exception 'Unknown code'; end if;
  delete from friend_codes where expires_at < now() - interval '1 day' or (profile_id = me.id and kind = 'qr' and created_at < now() - interval '10 minutes');
  if p_kind = 'link' then
    if p_new then delete from friend_codes where profile_id = me.id and kind = 'link';
    else select * into c from friend_codes where profile_id = me.id and kind = 'link' and expires_at > now() + interval '1 day' order by expires_at desc limit 1; end if;
  elsif (select count(*) from friend_codes where profile_id = me.id and kind = 'qr') >= 30 then
    select * into c from friend_codes where profile_id = me.id and kind = 'qr' order by expires_at desc limit 1;
  end if;
  if c.code is null then
    insert into friend_codes(code, profile_id, kind, expires_at) values (_fcode(), me.id, p_kind, now() + case when p_kind = 'qr' then interval '10 minutes' else interval '7 days' end) returning * into c;
  end if;
  return jsonb_build_object('code', c.code, 'expires_at', c.expires_at);
end $$;

-- who does this code belong to? (name only, for someone who hasn't signed in yet)
create or replace function public.friend_peek(p_code text) returns jsonb
language sql stable security definer set search_path = public as
$$ select jsonb_build_object('name', p.name) from friend_codes c join profiles p on p.id = c.profile_id
   where c.code = upper(regexp_replace(coalesce(p_code,''), '[^A-Za-z0-9]', '', 'g')) and c.expires_at > now() $$;

create or replace function public.friend_use(p_device uuid, p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me profiles; c friend_codes; o profiles; f friendships;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  select * into c from friend_codes where code = upper(regexp_replace(coalesce(p_code,''), '[^A-Za-z0-9]', '', 'g')) and expires_at > now();
  if c.code is null then return jsonb_build_object('status','bad'); end if;
  if c.profile_id = me.id then return jsonb_build_object('status','self'); end if;
  select * into o from profiles where id = c.profile_id;
  select * into f from friendships where a = least(me.id, o.id) and b = greatest(me.id, o.id) for update;
  if f.a is not null and f.status = 'ok' then return jsonb_build_object('status','already','id',o.id,'name',o.name,'email',o.email); end if;
  -- they said no to me before: a link they shared around doesn't undo that, showing me their QR in person does
  if f.a is not null and f.status = 'no' and f.from_id = me.id and c.kind = 'link' then return jsonb_build_object('status','pending','id',o.id,'name',o.name); end if;
  insert into friendships(a, b, from_id, status) values (least(me.id, o.id), greatest(me.id, o.id), me.id, 'ok')
    on conflict (a, b) do update set status = 'ok', hidden = false, created_at = now();
  return jsonb_build_object('status','ok','id',o.id,'name',o.name,'email',o.email,'new',true);
end $$;

create or replace function public.friend_request(p_device uuid, p_email text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me profiles; them profiles; f friendships;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  select * into them from profiles where email = lower(trim(p_email));
  if them.id is null then return jsonb_build_object('status','none'); end if;
  if them.id = me.id then raise exception 'That''s you.'; end if;
  select * into f from friendships where a = least(me.id, them.id) and b = greatest(me.id, them.id) for update;
  if f.a is not null then
    if f.status = 'ok' then return jsonb_build_object('status','ok','id',them.id,'name',them.name); end if;
    if f.from_id <> me.id then -- they asked first (or I declined before and changed my mind)
      update friendships set status = 'ok', hidden = false where a = f.a and b = f.b;
      return jsonb_build_object('status','ok','id',them.id,'name',them.name,'new',true);
    end if;
    update friendships set hidden = false where a = f.a and b = f.b;
    return jsonb_build_object('status','pending','id',them.id,'name',them.name);
  end if;
  if (select count(*) from friendships where from_id = me.id and status <> 'ok' and created_at > now() - interval '1 day') >= 20 then
    raise exception 'That''s a lot of requests. Try again tomorrow.'; end if;
  insert into friendships(a, b, from_id) values (least(me.id, them.id), greatest(me.id, them.id), me.id) on conflict do nothing;
  return jsonb_build_object('status','pending','id',them.id,'name',them.name,'new',true);
end $$;

-- Also cancels a request you sent. One they already declined just disappears from your list, so asking again still does nothing.
create or replace function public.friend_remove(p_device uuid, p_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare me profiles;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  update friendships set hidden = true where a = least(me.id, p_id) and b = greatest(me.id, p_id) and status = 'no' and from_id = me.id;
  if found then return true; end if;
  delete from friendships where a = least(me.id, p_id) and b = greatest(me.id, p_id);
  return found;
end $$;

create or replace function public.friend_list(p_device uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare me profiles;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  return jsonb_build_object(
    'friends', coalesce((select jsonb_agg((_public(o) - 'stats') || jsonb_build_object('id', o.id, 'stats', o.data->'pub') order by o.name)
      from friendships f join profiles o on o.id = case when f.a = me.id then f.b else f.a end where me.id in (f.a, f.b) and f.status = 'ok'), '[]'::jsonb),
    'incoming', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'name', o.name, 'member_no', o.member_no) order by f.created_at)
      from friendships f join profiles o on o.id = f.from_id where me.id in (f.a, f.b) and f.from_id <> me.id and f.status = 'pending'), '[]'::jsonb),
    'outgoing', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'name', o.name, 'email', o.email) order by f.created_at)
      from friendships f join profiles o on o.id = case when f.a = me.id then f.b else f.a end where f.from_id = me.id and f.status in ('pending','no') and not f.hidden), '[]'::jsonb));
end $$;

-- Whole-club leaderboard: names and numbers only, no emails. Follows each member's Public profile switches; "Hide me" leaves them out.
-- Averages only count once a member is on a version that separates games against people from bot games.
create or replace function public.club_board(p_device uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare me profiles;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  return jsonb_build_object('hidden', me.board_hidden, 'rows', coalesce((select jsonb_agg(x) from (
    select jsonb_build_object('name', p.name, 'me', p.id = me.id, 'cc', p.country,
      'avg', case when s.best then p.data->'pub'->'avg' end, 'mpr', case when s.best then p.data->'pub'->'mpr' end, 'co', case when s.best then p.data->'pub'->'co' end,
      'r01', case when s.ranks then p.r01 end, 'rcr', case when s.ranks then p.rcr end) x
    from profiles p, lateral (select
        coalesce((p.data->'pub'->'sh'->>'card')::boolean and (p.data->'pub'->'sh'->>'best')::boolean, false) as best,
        coalesce((p.data->'pub'->'sh'->>'card')::boolean and (p.data->'pub'->'sh'->>'ranks')::boolean, true) as ranks) s
    where not p.board_hidden or p.id = me.id order by greatest(p.r01, p.rcr) desc nulls last limit 500) t), '[]'::jsonb));
end $$;

revoke execute on function public._fcode() from public, anon, authenticated;
revoke execute on function public.friend_code(uuid,text,boolean), public.friend_peek(text), public.friend_use(uuid,text), public.club_board(uuid) from public;
grant execute on function public.friend_code(uuid,text,boolean), public.friend_peek(text), public.friend_use(uuid,text), public.club_board(uuid) to anon, authenticated;
notify pgrst, 'reload schema';
