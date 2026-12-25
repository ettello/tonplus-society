-- v14: code review, December 24. Safe to run while phones are on the older version.
-- 1. leaderboard() was no longer used by the app, and it returned members' emails to anyone who called it.
drop function if exists public.leaderboard(text, integer);
drop function if exists public._pin_check(text, text);

-- 2. PIN guesses: 10 an hour per device stays. A device that has never signed in to this account before also shares
--    a limit of 30 a day with every other new device, so making up new device ids doesn't buy more guesses.
--    Phones you already use are never locked out by someone else's guessing.
create or replace function public._pin_check2(p_email text, p_pin text, p_device uuid) returns public.profiles
language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles; fails int;
begin
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;
  delete from pin_attempts where email = _norm(p_email) and not ok and at < now() - interval '2 days';
  select count(*) into fails from pin_attempts where email = _norm(p_email) and device is not distinct from p_device
    and not ok and at > now() - interval '1 hour';
  if fails >= 10 then raise exception 'Too many wrong PINs on this device. Try again in an hour.'; end if;
  select * into p from profiles where email = _norm(p_email);
  if p.id is null then raise exception 'No member with that email'; end if;
  if p.device_token is distinct from p_device
     and not exists (select 1 from pin_attempts where email = p.email and device = p_device and ok) then
    select count(*) into fails from pin_attempts a where a.email = p.email and not a.ok and a.at > now() - interval '1 day'
      and not exists (select 1 from pin_attempts k where k.email = a.email and k.device = a.device and k.ok);
    if fails >= 30 then raise exception 'Too many wrong PINs for this account today. Try again tomorrow, or use your security word.'; end if;
  end if;
  if p.pin_hash <> crypt(p_pin, p.pin_hash) then
    insert into pin_attempts(email, ok, device) values (p.email, false, p_device);
    return null;
  end if;
  -- one "ok" row per device is enough to remember it
  delete from pin_attempts where email = p.email and device is not distinct from p_device;
  insert into pin_attempts(email, ok, device) values (p.email, true, p_device);
  return p;
end $$;
revoke execute on function public._pin_check2(text, text, uuid) from public, anon, authenticated;

-- a PIN reset with the security word clears the wrong guesses too
create or replace function public.reset_pin_word(p_device uuid, p_email text, p_word text, p_new text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles;
begin
  select * into p from profiles where email = _norm(p_email);
  if p.id is null or p.word_hash is null then
    return jsonb_build_object('error','No security word is set for that email. Ask the club admin to reset your PIN.');
  end if;
  if p.word_lock is not null and p.word_lock > now() then
    return jsonb_build_object('error','Too many tries. Try again in 30 minutes.');
  end if;
  if p_new is null or p_new !~ '^[0-9]{4}$' then return jsonb_build_object('error','Choose a 4-digit PIN.'); end if;
  if p.word_hash <> crypt(_wnorm(p_word), p.word_hash) then
    if p.word_fails + 1 >= 5 then
      update profiles set word_fails = 0, word_lock = now() + interval '30 minutes' where id = p.id;
    else
      update profiles set word_fails = p.word_fails + 1 where id = p.id;
    end if;
    return jsonb_build_object('error','That security word is not right.');
  end if;
  update profiles set pin_hash = crypt(p_new, gen_salt('bf')), word_fails = 0, word_lock = null where id = p.id;
  delete from pin_attempts where email = p.email and not ok;
  return jsonb_build_object('ok', true);
end $$;

-- 3. housekeeping from the database advisor
alter function public._norm(text) set search_path = public;
alter function public._wnorm(text) set search_path = public;
alter function public._week(timestamptz) set search_path = public;
alter function public._public(public.profiles) set search_path = public;
create index if not exists confirms_profile on public.confirms (profile_id);
create index if not exists push_subs_profile on public.push_subs (profile_id);
create index if not exists weekly_scores_profile on public.weekly_scores (profile_id);
notify pgrst, 'reload schema';
