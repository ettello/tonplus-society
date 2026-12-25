# Ton+ Society

Darts scorer and coach. Live at https://tonplus-society.vercel.app

## How it fits together

- **The app** is one page, `public/app.html`, put together from `src/` (`src/js`, `src/css`, `src/index.html`). Don't edit `public/app.html` by hand.
- **The website around it** is Next.js: privacy, terms, `/admin`, and the small server routes in `app/api`.
- **The guide** at `/guide` is written by `python3 scripts/guide.py`.
- **The database** is Supabase. The app only talks to it through the functions in `supabase/*.sql`; no table can be read directly.
- **Everything works offline.** `public/sw.js` keeps a copy of the app on the phone, and results wait in line until there's a connection.

## Making a change

1. Edit files in `src/`, then `npm run app`.
2. `npm test` (about five minutes). `node tests/run.js review lint` runs just some of it.
3. `bash tests/devices/run.sh` opens every screen at 38 phone, tablet and laptop sizes, and the scoreboard with the phone on its side. `python3 tests/devices/tapper.py` then taps thousands of random buttons looking for crashes.
4. Bump `VERSION` in `public/sw.js`, and add what changed at the top of `CHANGELOG` in `src/js/05-board-01.js`.
5. Push to `main`. Vercel runs all the tests again and only publishes if they pass.

## Database updates

Run in order on a new project: `v1.sql`, `catch-up-v2-v9.sql`, then `v10.sql` up to the newest. `v6-cron.sql` sets the hourly clock.
Each file is safe to run twice, and must keep phones on older versions working.

## Backups

`/admin` → Overview → **Download a backup** saves everything in one file, locked with the admin password. Make one before every database update,
and now and then in between. The file is no use without the password it was made with, so keep both.

- **One member is gone by mistake:** open the file on the same page and tick who to bring back.
- **The whole database is gone:** make a new Supabase project, run the files under "Database updates", put the new addresses and keys in Vercel,
  redeploy, open `/admin`, open the file, **Put everything back**. Phones that were signed in stay signed in.
- It only adds what is missing. Nothing that is there now is overwritten.
- A new table has to be added to `app/api/admin/pages.mjs` and to `backup_put` in the SQL. The tests fail until it is.

## Settings in Vercel

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the public one), `SUPABASE_SECRET_KEY`, `ADMIN_PASSWORD`, `CRON_SECRET`,
`NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`. Never put their values in this repository.
