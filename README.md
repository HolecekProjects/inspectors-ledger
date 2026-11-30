<p align="center">
  <img src="docs/screenshots/prehled.webp" alt="Overview of all 31 days at the border in the dark theme" width="860">
</p>

<h1 align="center">Papers, Please – day-by-day cheat sheet</h1>

<p align="center">
  A cheat sheet for every day of the game: rules, documents, seals, EZIC, tokens, endings and achievements.<br>
  Graphics and texts are taken from <strong>your own</strong> installed copy of the game. One A4 page per day.
</p>

<p align="center">
  <a href="https://github.com/HolecekProjects/papers-please/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/HolecekProjects/papers-please/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license (code only)" src="https://img.shields.io/badge/license-MIT%20(code)-3a2f2a"></a>
  <a href="CHANGELOG.md"><img alt="Version" src="https://img.shields.io/badge/version-1.5.1-8e1f2f"></a>
  <img alt="Astro 7" src="https://img.shields.io/badge/Astro-7-2d6b3c">
</p>

<p align="center">
  <strong>English</strong> · <a href="README.cs.md">Čeština</a>
</p>

> **Unofficial fan project.** Not affiliated with Lucas Pope or 3909 LLC. This repo contains no graphics, fonts or verbatim texts from the game – see [NOTICE.md](NOTICE.md).

---

## Features

| | |
| --- | --- |
| **31 days, one page each** | For every day: rules in effect (new / today only / last day), who presents which documents, documents with checkpoints, seals, a map of bans and confiscations, tools, budget and events. Use ← → to move between days. |
| **A4 printing** | Every day fits on a single A4 page (verified by `npm run check:print`). |
| **20 endings** | Numbered as in the game (the escape counts twice), a "got it / missing" overview grid, conditions and the original text of each ending from your game. |
| **13 achievements** | How to get each one, missable days, recommended order of playthroughs. |
| **Progress from Steam** | `npm run sync-progress` reads unlocked achievements from your local Steam install and ticks them off automatically. Nothing is sent anywhere. |
| **Verified data** | Event days, EZIC tasks and ending conditions verified against the game files and the wiki; unverified items are marked with "?". |
| **Offline and mobile** | Works offline (service worker), light and dark theme, mobile first. |
| **Czech and English** | The English version lives at `/en/` and matches the game: names, ending texts and graphics (documents, buttons, stamps) come from your game's English localization, custom texts are translated. Language switch in the header, progress is shared. |

<p align="center">
  <img src="docs/screenshots/den.webp" alt="Cheat sheet for a single day in the light theme" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/endingy.webp" alt="Endings overview: ticked and unticked tiles" width="640">
  &nbsp;
  <img src="docs/screenshots/mobil.webp" alt="Endings on mobile" width="190">
</p>

<sub>Screenshots are from the version without game files (custom SVG documents and pixel-art icons). With the game installed, the original graphics are shown instead.</sub>

## Quick start (Linux)

> This branch is for **Linux**. For Windows, use the [`windows`](https://github.com/HolecekProjects/papers-please/tree/windows) branch.

You need Node.js 22.23+ (e.g. via [nvm](https://github.com/nvm-sh/nvm): `nvm install 24`) and (optionally)
*Papers, Please* from Steam – both the native Linux version and the one running through Proton work.

```bash
git clone -b linux https://github.com/HolecekProjects/papers-please.git
cd papers-please
npm install
npm run dev          # http://localhost:4321
```

**One command:** `./start.sh` – on first run it installs dependencies, starts the server and opens the browser (Ctrl+C stops it).

On start, `npm run dev` finds the game in Steam automatically and extracts its graphics and ending texts into the gitignored `public/game/`.
It looks in `~/.local/share/Steam`, `~/.steam/steam`, `~/.steam/root`, Flatpak (`~/.var/app/com.valvesoftware.Steam/.local/share/Steam`)
and Snap, including other Steam libraries. Steam installed elsewhere:

```bash
npm run import-assets -- --steam ~/path/to/Steam
npm run sync-progress -- --steam ~/path/to/Steam
```

Finding and extracting the game on Linux is verified by `npm test` in CI (against a fake Steam install). If it doesn't find your game,
let me know via the *Chyba webu* (website bug) issue template.

Without the game the site still works – just with custom SVG documents, pixel-art icons and no ending texts.

## Graphics and texts from the game

The game keeps its graphics and localization in `PapersPlease_Data/StreamingAssets/loc/<language>.zip`. The `import-assets` script
picks images (documents, M.O.A./M.O.L. seals, buttons, stamps, icons) from that archive in **your** copy of the game, and ending texts
from `data/Loc.csv`. The result stays only on your machine in `public/game/` (gitignored) – nothing is downloaded or shared.
So don't publish a build that contains game graphics.

Choose the graphics language with `--lang` (default `cs`; the game also has `en`, `de`, …). Uses its own ZIP reader, no extra dependencies.

## Progress from the game

`npm run sync-progress` (also runs with `npm run dev`) reads only local Steam files
(`appcache/stats/UserGameStats_<account>_239030.bin` and the schema) and writes the gitignored `public/progress.json`:

- unlocked achievements are ticked off and marked "from game",
- endings are marked only when a specific achievement corresponds to them (Too Honest, Hired Rifle, Member of the Order, Snowier Pastures, Glory to Arstotzka).

The game stores other endings only in encrypted saves, so those are ticked off manually. `--watch` rewrites the file on every change.

## Verified data and sources

- **From the game files** (game 1.4.11.124): rules and their days (from the daily bulletins), document fields, official names, ending texts, achievements, apartments.
- **Based on the [Papers Please Wiki](https://papersplease.fandom.com/)**, rewritten in my own words: story event days, the 5 EZIC tasks and ending bands, ending conditions, costs, tokens, characters.
- Every verified item has a `src` field in `game.json`; the list of sources is on the *Reference → Sources and verification* page.
- **Only the price of medicine remains unverified** (shown as "?" on the site) – the game doesn't state it in its texts and neither does the wiki. Corrections welcome – see [CONTRIBUTING.md](CONTRIBUTING.md).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | dev server at http://localhost:4321 (loads game graphics and progress before starting) |
| `npm run build` / `npm run preview` | static build into `dist/` (incl. `sw.js` for offline) and its preview |
| `npm run check:data` | data check: ending / EZIC / achievement references, sources, sprite bounds, no verbatim game texts |
| `npm test` | import test against a fake Steam install with a synthetic zip (no game files) |
| `npm run check:print` | (with the server running) verifies that each day = 1 A4 page; `--pdf` saves a PDF into `dist-print/` |
| `npm run import-assets` | graphics and ending texts from the installed game → `public/game/`; options `--steam`, `--lang`, `--dry`, or a path to a folder / `cs.zip` |
| `npm run sync-progress` | progress from Steam → `public/progress.json`; options `--steam`, `--account`, `--watch` |
| `npm run import-loc -- <folder>` | pulls official names from the game's `Loc.csv` into `src/i18n/cs.json` (`--dry` only prints the changes) |
| `npm run import-achievements -- list.txt` | fills in official achievement names and descriptions |

## Pages

| URL (Czech) | URL (English) | Content |
| --- | --- | --- |
| `/` | `/en/` | 31 tiles with "new" flags, search, filters (EZIC / tokens / achievements / new rules) |
| `/den/1` … `/den/31` | `/en/day/1` … `/en/day/31` | day cheat sheet: rules, who presents what, documents, seals, events and characters, EZIC, tokens, map, tools, budget |
| `/endingy` | `/en/endings` | overview of the 20 endings, which ones you have (from game / manual), conditions, original texts, EZIC counter |
| `/achievementy` | `/en/achievements` | guide to the 13 achievements, recommended playthroughs, checklist with progress |
| `/reference` | `/en/reference` | countries and cities, districts, apartments, EZIC and tokens, all documents, sources |

Checklists are saved in `localStorage` (`pp-checklist`), the theme in `pp-theme`.

## Structure

```
src/
  data/game.json        game data (see below)           data/sprites.ts   game sprite crops for icons
  data/model.ts         what applies on day N (new / today only / last day / ended)
  i18n/cs.json, en.json UI texts (ui.*) and official names from the game (names.*)
  components/           DocCard, Seal, GameSprite, Icon (pixel art), Check, EzicCounter
  layouts/Base.astro    header, theme, footer, service worker registration
  pages/                index, den/[n], endingy, achievementy, reference (+ en/)
  scripts/              client JS: checklist + game progress, day navigation, filter
  styles/               global.css ("Papír" and "Kukaň" themes), print.css (A4)
scripts/                import-assets, sync-progress, check-data, check-print, import-loc, import-achievements
public/seals/           custom pixel-art seals (GOV, forgery)
public/game/            ← created by import-assets from your game (gitignored)
```

## Data model (`src/data/game.json`)

Day ranges: `from` (inclusive) and `to` (inclusive, `null` = until the end); the state for a given day is computed automatically.
`"overit": true` = shown as "?" on the site, `"src"` = source id from `meta.sources`.

| Key | Description |
| --- | --- |
| `meta` | start date, number of days, `sealsFrom`, `ezicMax`, `sources[]` |
| `countries[]`, `districts[]`, `entrants[]` | countries and passport-issuing cities, districts, entrant categories |
| `tools[]`, `seals[]`, `documents[]` | tools, seals, documents (fields, photo, seal, checks) |
| `rules[]`, `requirements[]`, `bans[]` | rules, "who presents what", bans and confiscations |
| `economy` | salary, citations, `costs[]`, `apartments[]` |
| `days[]`, `characters[]` | events, characters and warnings by day |
| `ezic[]`, `ezicOutcomes[]` | EZIC tasks (`counts` = counts towards 0–5) and bands → endings |
| `tokens[]`, `achievements[]`, `achievementRoutes[]` | tokens, achievements, recommended playthroughs |
| `endings[]` | `n` (number as in the game), `key` (= `end:<key>` in the game's `Loc.csv`), `locKey`, `cat`, `title`, `condition` |

Verbatim ending texts are not in `game.json` (enforced by `check:data`); they are loaded from `public/game/loc.json`.

## Contributing

Data fixes with a source, bug reports and ideas are welcome – see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The code is licensed under [MIT](LICENSE). *Papers, Please* and all of its graphics, texts and names belong to Lucas Pope / 3909 LLC
and are not covered by this license – see [NOTICE.md](NOTICE.md).
