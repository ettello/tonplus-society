-- Ton+ Society · RESET: removes every account and all member data. Keeps the app's tables and functions,
-- so nothing breaks; the next person to sign up becomes member #0001.
-- Paste into Supabase → SQL Editor → New query → Run. This cannot be undone.
do $$
declare t text;
begin
  foreach t in array array['push_log','push_subs','board_state','weekly_scores','duels','pin_codes','pin_attempts',
    'device_confirms','confirms','stat_events','events','match_players','matches','ratings','achievements','bookmarks',
    'drill_sessions','challenge_entries','challenges','daily_entries','daily_challenge','profiles'] loop
    if to_regclass('public.' || t) is not null then execute format('truncate table public.%I restart identity cascade', t); end if;
  end loop;
end $$;
-- Optional: also clear your test feedback, crash reports and usage counts. Remove the two dashes to include them.
-- truncate table public.feedback, public.errors, public.usage_counts, public.usage_days restart identity;
select 'Reset done. Members left: ' || count(*) from public.profiles;
