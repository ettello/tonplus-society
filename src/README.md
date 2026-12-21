# App source

The app ships as one file (`public/app.html`), built from these pieces by `npm run app`
(`scripts/build-app.js` → `scripts/assemble.js`). Edit the pieces, never `public/app.html`.

- `index.html` – page shell; `@include(path)` pulls in the files below
- `css/` – styles, in load order
- `js/` – the app script, concatenated in file-name order:
  - `00-games` game definitions · `01-checkout-bots` checkout routes and bot throwing
  - `02-battles-drills` Battles and training drills · `03-state` saved data, PIN hashing, session state
  - `04-match-rules` match setup, scoring rules, ratings · `05-board-01` the 01 scoreboard, per-dart pad, stats helpers
  - `06-pads-cricket` keypads and the Cricket board · `07-end-screen` end of match
  - `08-views` Home, Setup, Game, Stats, Train, Profile, Welcome · `09-old-ipad` fixes for old Safari
  - `10-render` drawing the screen · `11-handlers` every button's action
  - `12-sync` club accounts, sync, usage counts · `13-boot` start-up

`npm test` runs every check in `tests/suites` (also run on each Vercel build; a failure stops the deploy).
