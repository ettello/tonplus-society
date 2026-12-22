-- v10: security word for PIN recovery + account merge (run once in the Supabase SQL editor; safe to run again)
-- The word is stored hashed (like PINs), compared case- and space-insensitively.
-- 5 wrong words lock that account's word reset for 30 minutes.

alter table public.profiles add column if not exists word_hash text;
alter table public.profiles add column if not exists word_fails int not null default 0;
alter table public.profiles add column if not exists word_lock timestamptz;

create or replace function public._wnorm(t text) returns text language sql immutable as
$$ select regexp_replace(lower(trim(coalesce(t,''))), '\s+', ' ', 'g') $$;

-- set or change your word: you must be signed in on this device and enter your PIN
create or replace function public.set_word(p_device uuid, p_pin text, p_word text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare p public.profiles;
begin
  select * into p from profiles where device_token = p_device;
  if p.id is null then return jsonb_build_object('error','Sign in first.'); end if;
  if (_pin_check2(p.email, p_pin, p_device)).id is null then return jsonb_build_object('error','That PIN is not right.'); end if;
  if length(_wnorm(p_word)) < 3 then return jsonb_build_object('error','Use at least 3 letters.'); end if;
  update profiles set word_hash = crypt(_wnorm(p_word), gen_salt('bf')), word_fails = 0, word_lock = null where id = p.id;
  return jsonb_build_object('ok', true);
end $$;

-- forgot PIN: email + security word + new PIN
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
  if p.word_hash <> crypt(_wnorm(p_word), p.word_hash) then
    if p.word_fails + 1 >= 5 then
      update profiles set word_fails = 0, word_lock = now() + interval '30 minutes' where id = p.id;
    else
      update profiles set word_fails = p.word_fails + 1 where id = p.id;
    end if;
    return jsonb_build_object('error','That security word is not right.');
  end if;
  if p_new !~ '^[0-9]{4}$' then return jsonb_build_object('error','Choose a 4-digit PIN.'); end if;
  update profiles set pin_hash = crypt(p_new, gen_salt('bf')), word_fails = 0, word_lock = null where id = p.id;
  return jsonb_build_object('ok', true);
end $$;

-- flags now also say whether a word is set
create or replace function public.my_flags(p_device uuid) returns jsonb
language sql stable security definer set search_path = public as
$$ select jsonb_build_object(
     'tester', coalesce((select tester from profiles where device_token = p_device), false),
     'word', coalesce((select word_hash is not null from profiles where device_token = p_device), false)) $$;

-- Account merge: move an old account into the signed-in one. Needs the old account's PIN.
-- Returns the old account's stats so the app can combine them, relabels its archived matches,
-- then closes the old account (its row is deleted; others see it as "Former member").
create or replace function public.merge_account(p_device uuid, p_old_email text, p_old_pin text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me public.profiles; old public.profiles;
begin
  select * into me from profiles where device_token = p_device;
  if me.id is null then return jsonb_build_object('error','Sign in first.'); end if;
  if _norm(p_old_email) = me.email then return jsonb_build_object('error','That is the account you are signed in with.'); end if;
  old := _pin_check2(p_old_email, p_old_pin, p_device);
  if old.id is null then return jsonb_build_object('error','That email and PIN don''t match an account.'); end if;
  update matches set players = (
      select jsonb_agg(case when e->>'email' = old.email then jsonb_set(e, '{email}', to_jsonb(me.email)) || jsonb_build_object('name', me.name) else e end)
      from jsonb_array_elements(players) e)
    where players @> jsonb_build_array(jsonb_build_object('email', old.email));
  delete from profiles where id = old.id;
  return jsonb_build_object('ok', true, 'data', old.data, 'name', old.name, 'member_no', old.member_no);
end $$;

revoke all on function public._wnorm(text) from public, anon, authenticated;
grant execute on function public.set_word(uuid,text,text), public.reset_pin_word(uuid,text,text,text), public.my_flags(uuid), public.merge_account(uuid,text,text) to anon, authenticated;
notify pgrst, 'reload schema';
