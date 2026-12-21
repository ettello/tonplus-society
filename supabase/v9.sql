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
