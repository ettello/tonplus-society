-- Ton+ Society · hourly reminder clock (optional, for practice reminders + Monday recap pushes).
-- 1) Replace PASTE_CRON_SECRET below with the CRON_SECRET you put in Vercel.
-- 2) Paste into Supabase → SQL Editor → New query → Run.
create extension if not exists pg_net;
create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname = 'tps-hourly';
select cron.schedule('tps-hourly', '2 * * * *', $$
  select net.http_post(url := 'https://tonplus-society.vercel.app/api/cron',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret','PASTE_CRON_SECRET'),
    body := '{}'::jsonb)
$$);
