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
