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
