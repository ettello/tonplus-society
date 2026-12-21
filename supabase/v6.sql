-- Ton+ Society · database v6 add-on: push notification subscriptions.
-- Paste into Supabase → SQL Editor → New query → Run.
create table if not exists public.push_subs (
  device uuid primary key,
  profile_id uuid references public.profiles(id) on delete cascade,
  sub jsonb not null,
  tz text not null default 'America/New_York',
  remind_hour int check (remind_hour between 0 and 23),
  recap boolean not null default true,
  last_remind date,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;

-- Save this device's subscription for whoever is signed in on it
create or replace function public.save_push(p_device uuid, p_sub jsonb, p_tz text, p_remind int, p_recap boolean) returns boolean
language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  select id into pid from profiles where device_token = p_device;
  if pid is null then return false; end if;
  if octet_length(p_sub::text) > 4000 then raise exception 'Subscription too large'; end if;
  insert into push_subs(device, profile_id, sub, tz, remind_hour, recap) values (p_device, pid, p_sub, coalesce(nullif(p_tz,''),'America/New_York'), p_remind, coalesce(p_recap,true))
  on conflict (device) do update set profile_id = excluded.profile_id, sub = excluded.sub, tz = excluded.tz, remind_hour = excluded.remind_hour, recap = excluded.recap;
  return true;
end $$;
create or replace function public.delete_push(p_device uuid) returns void
language sql security definer set search_path = public as $$ delete from push_subs where device = p_device $$;
revoke execute on function public.save_push(uuid,jsonb,text,int,boolean), public.delete_push(uuid) from public;
grant execute on function public.save_push(uuid,jsonb,text,int,boolean), public.delete_push(uuid) to anon, authenticated;
