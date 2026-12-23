-- v11: friend requests (both sides must agree). Safe to run more than once.
-- Pairs are stored once, smaller id first. A declined request stays hidden from the sender.
create table if not exists public.friendships (
  a uuid not null references public.profiles(id) on delete cascade,
  b uuid not null references public.profiles(id) on delete cascade,
  from_id uuid not null,
  status text not null default 'pending' check (status in ('pending','ok','no')),
  created_at timestamptz not null default now(),
  primary key (a, b), check (a < b)
);
create index if not exists friendships_b on public.friendships(b);
alter table public.friendships enable row level security;
revoke all on public.friendships from anon, authenticated;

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
      update friendships set status = 'ok' where a = f.a and b = f.b;
      return jsonb_build_object('status','ok','id',them.id,'name',them.name,'new',true);
    end if;
    return jsonb_build_object('status','pending','id',them.id,'name',them.name);
  end if;
  if (select count(*) from friendships where from_id = me.id and status <> 'ok' and created_at > now() - interval '1 day') >= 20 then
    raise exception 'That''s a lot of requests. Try again tomorrow.'; end if;
  insert into friendships(a, b, from_id) values (least(me.id, them.id), greatest(me.id, them.id), me.id) on conflict do nothing;
  return jsonb_build_object('status','pending','id',them.id,'name',them.name,'new',true);
end $$;

create or replace function public.friend_respond(p_device uuid, p_id uuid, p_ok boolean) returns boolean
language plpgsql security definer set search_path = public as $$
declare me profiles;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  update friendships set status = case when p_ok then 'ok' else 'no' end
   where a = least(me.id, p_id) and b = greatest(me.id, p_id) and from_id = p_id and status = 'pending';
  return found;
end $$;

create or replace function public.friend_remove(p_device uuid, p_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare me profiles;
begin
  me := _me(p_device); if me.id is null then raise exception 'Sign in first'; end if;
  -- a request they declined can't be cleared by the sender to ask again
  delete from friendships where a = least(me.id, p_id) and b = greatest(me.id, p_id) and (status <> 'no' or from_id <> me.id);
  return found;
end $$;

-- Friends come with their public stats. People who asked you show a name only, never an email.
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
      from friendships f join profiles o on o.id = case when f.a = me.id then f.b else f.a end where f.from_id = me.id and f.status in ('pending','no')), '[]'::jsonb));
end $$;

-- Looking someone up by email no longer returns their stats: those are for friends
create or replace function public.find_player(p_email text) returns jsonb
language sql security definer stable set search_path = public as
$$ select _public(p) - 'stats' - 'since' from profiles p where p.email = _norm(p_email) $$;

revoke execute on function public.friend_request(uuid,text), public.friend_respond(uuid,uuid,boolean), public.friend_remove(uuid,uuid), public.friend_list(uuid) from public;
grant execute on function public.friend_request(uuid,text), public.friend_respond(uuid,uuid,boolean), public.friend_remove(uuid,uuid), public.friend_list(uuid) to anon, authenticated;
notify pgrst, 'reload schema';
