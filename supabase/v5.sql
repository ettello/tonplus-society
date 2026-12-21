-- Ton+ Society · database v5 add-on: delete a mis-scored match record (only the device that saved it).
-- Paste into Supabase → SQL Editor → New query → Run.
create or replace function public.delete_match(p_device uuid, p_id text) returns boolean
language sql security definer set search_path = public as
$$ with d as (delete from matches where id = p_id and device_token = p_device returning 1) select exists(select 1 from d) $$;
revoke execute on function public.delete_match(uuid,text) from public;
grant execute on function public.delete_match(uuid,text) to anon, authenticated;
