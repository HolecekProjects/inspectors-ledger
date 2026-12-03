<p align="center">
  <img src="docs/screenshots/en/overview.webp" alt="Overview of all 31 days at the border in the dark theme" width="860">
</p>

<h1 align="center">Inspector's Ledger</h1>

<p align="center">
  A day-by-day cheat sheet for <em>Papers, Please</em>.<br>
  A cheat sheet for every day of the game: rules, documents, seals, EZIC, tokens, endings and achievements.<br>
  Graphics and texts are taken from <strong>your own</strong> installed copy of the game. One A4 page per day.
</p>

<p align="center">
  <a href="https://github.com/HolecekProjects/inspectors-ledger/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/HolecekProjects/inspectors-ledger/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license (code only)" src="https://img.shields.io/badge/license-MIT%20(code)-3a2f2a"></a>
  <a href="CHANGELOG.md"><img alt="Version" src="https://img.shields.io/badge/version-1.6.0-8e1f2f"></a>
  <img alt="Astro 7" src="https://img.shields.io/badge/Astro-7-2d6b3c">
</p>

<details open>
<summary><h3>🇬🇧 English</h3></summary>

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
  <img src="docs/screenshots/en/day.webp" alt="Cheat sheet for a single day in the light theme" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/en/endings.webp" alt="Endings overview: ticked and unticked tiles" width="640">
  &nbsp;
  <img src="docs/screenshots/en/mobile.webp" alt="Endings on mobile" width="190">
</p>

<sub>Screenshots are from the version without game files (custom SVG documents and pixel-art icons). With the game installed, the original graphics are shown instead.</sub>

## Quick start (Linux)

> This branch is for **Linux**. For Windows, use the [`windows`](https://github.com/HolecekProjects/inspectors-ledger/tree/windows) branch.

You need Node.js 22.23+ (e.g. via [nvm](https://github.com/nvm-sh/nvm): `nvm install 24`) and (optionally)
*Papers, Please* from Steam – both the native Linux version and the one running through Proton work.

```bash
git clone -b linux https://github.com/HolecekProjects/inspectors-ledger.git
cd inspectors-ledger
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

Checklists are saved in `localStorage` (`inspectors-ledger-checklist`), the theme in `inspectors-ledger-theme`.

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

</details>

<details>
<summary><h3>🇨🇿 Čeština</h3></summary>

<p align="center">
  Cheat sheet po dnech pro <em>Papers, Please</em>.<br>
  Tahák na každý den hry: pravidla, doklady, pečetě, EZIC, tokeny, endingy a achievementy.<br>
  Grafiku a texty si vezme z <strong>tvé vlastní</strong> nainstalované hry. Na jednu stránku A4 na den.
</p>

> **Neoficiální fanouškovský projekt.** Není spojený s Lucasem Popem ani 3909 LLC. Repo neobsahuje žádnou grafiku, font ani doslovné texty ze hry – viz [NOTICE.md](NOTICE.md).

---

## Co umí

| | |
| --- | --- |
| **31 dní na jedné stránce** | Pro každý den: platná pravidla (nová / jen dnes / naposledy), kdo předkládá jaké doklady, doklady s kontrolními body, pečetě, mapa zákazů a zabavování, nástroje, rozpočet a události. Šipkami ← → mezi dny. |
| **Tisk na A4** | Každý den se vejde na jednu stranu A4 (ověřuje `npm run check:print`). |
| **20 endingů** | Číslování jako ve hře (útěk se počítá dvakrát), přehledová mřížka „mám / nemám“, podmínky a originální text každého konce z tvé hry. |
| **13 achievementů** | Postup ke každému, dny, co lze propásnout, doporučené pořadí průchodů. |
| **Postup ze Steamu** | `npm run sync-progress` přečte odemčené achievementy z lokálního Steamu a sám je odškrtne. Nic neodesílá. |
| **Ověřená data** | Dny událostí, úkoly EZIC a podmínky endingů ověřené podle herních souborů a wiki; neověřené položky mají „?“. |
| **Offline a mobil** | Funguje offline (service worker), světlý i tmavý motiv, mobil first. |
| **Čeština i angličtina** | Anglická verze na `/en/` jako ve hře: názvy, texty endingů i grafika (doklady, tlačítka, razítka) z anglické lokalizace tvé hry, vlastní texty přeložené. Přepínač jazyka v hlavičce, postup je společný. |

<p align="center">
  <img src="docs/screenshots/den.webp" alt="Tahák jednoho dne ve světlém motivu" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/endingy.webp" alt="Přehled endingů: odškrtnuté a neodškrtnuté dlaždice" width="640">
  &nbsp;
  <img src="docs/screenshots/mobil.webp" alt="Endingy na mobilu" width="190">
</p>

<sub>Screenshoty jsou z verze bez herních souborů (vlastní SVG doklady a pixel-art ikony). S nainstalovanou hrou se místo nich zobrazí originální grafika.</sub>

## Rychlý start (Linux)

> Tahle větev je pro **Linux**. Pro Windows je větev [`windows`](https://github.com/HolecekProjects/inspectors-ledger/tree/windows).

Potřebuješ Node.js 22.23+ (např. přes [nvm](https://github.com/nvm-sh/nvm): `nvm install 24`) a (volitelně)
*Papers, Please* ze Steamu – nativní linuxovou verzi i verzi spouštěnou přes Proton.

```bash
git clone -b linux https://github.com/HolecekProjects/inspectors-ledger.git
cd inspectors-ledger
npm install
npm run dev          # http://localhost:4321
```

**Jedním příkazem:** `./start.sh` – při prvním spuštění sám nainstaluje závislosti, spustí server a otevře prohlížeč (Ctrl+C ho zastaví).

Při startu `npm run dev` sám najde hru ve Steamu a rozbalí z ní grafiku a texty endingů do gitignorovaného `public/game/`.
Hledá v `~/.local/share/Steam`, `~/.steam/steam`, `~/.steam/root`, ve Flatpaku (`~/.var/app/com.valvesoftware.Steam/.local/share/Steam`)
a ve Snapu, včetně dalších knihoven Steamu. Steam jinde:

```bash
npm run import-assets -- --steam ~/cesta/ke/Steam
npm run sync-progress -- --steam ~/cesta/ke/Steam
```

Hledání a rozbalení na Linuxu ověřuje `npm test` v CI (na falešné instalaci Steamu). Kdyby tvou hru nenašel,
dej vědět přes issue *Chyba webu*.

Bez hry web funguje dál – jen s vlastními SVG doklady, pixel-art ikonami a bez textů endingů.

## Grafika a texty ze hry

Hra má grafiku i lokalizaci v `PapersPlease_Data/StreamingAssets/loc/<jazyk>.zip`. Skript `import-assets` z tohoto
archivu **tvé** kopie hry vybere obrázky (doklady, pečetě M.O.A./M.O.L., tlačítka, razítka, ikony) a z `data/Loc.csv`
texty endingů. Výsledek zůstává jen u tebe v `public/game/` (gitignorováno) – nic se nestahuje ani nesdílí.
Build s herní grafikou proto nikam nezveřejňuj.

Jazyk grafiky volíš přes `--lang` (výchozí `cs`, hra má i `en`, `de`, …). Vlastní čtečka ZIPu, bez dalších závislostí.

## Postup ze hry

`npm run sync-progress` (spouští se i s `npm run dev`) čte jen lokální soubory Steamu
(`appcache/stats/UserGameStats_<účet>_239030.bin` a schéma) a zapíše gitignorovaný `public/progress.json`:

- odemčené achievementy se odškrtnou a označí „ze hry“,
- endingy se označí, jen když jim odpovídá konkrétní achievement (Too Honest, Hired Rifle, Member of the Order, Snowier Pastures, Glory to Arstotzka).

Ostatní endingy hra ukládá jen do šifrovaných savů, takže se odškrtávají ručně. `--watch` soubor přepisuje při každé změně.

## Ověřená data a zdroje

- **Z herních souborů** (hra 1.4.11.124): pravidla a jejich dny (z denních bulletinů), pole dokladů, oficiální názvy, texty endingů, achievementy, byty.
- **Podle [Papers Please Wiki](https://papersplease.fandom.com/)**, převedeno vlastními slovy: dny příběhových událostí, 5 úkolů EZIC a pásma endingů, podmínky endingů, náklady, tokeny, postavy.
- Každá ověřená položka má v `game.json` pole `src`; seznam zdrojů je na stránce *Reference → Zdroje a ověření*.
- **Neověřená zůstává jen cena léků** (na webu „?“) – hra ji v textech neuvádí a wiki také ne. Opravy vítám – viz [CONTRIBUTING.md](CONTRIBUTING.md).

## Příkazy

| Příkaz | Co dělá |
| --- | --- |
| `npm run dev` | vývojový server na http://localhost:4321 (před startem načte herní grafiku a postup) |
| `npm run build` / `npm run preview` | statický build do `dist/` (vč. `sw.js` pro offline) a jeho náhled |
| `npm run check:data` | kontrola dat: odkazy endingů / EZIC / achievementů, zdroje, meze spritů, žádné doslovné texty ze hry |
| `npm test` | test importu na falešné instalaci Steamu se syntetickým zipem (bez herních souborů) |
| `npm run check:print` | (při běžícím serveru) ověří, že každý den = 1 strana A4; `--pdf` uloží PDF do `dist-print/` |
| `npm run import-assets` | grafika a texty endingů z nainstalované hry → `public/game/`; volby `--steam`, `--lang`, `--dry`, nebo cesta ke složce / `cs.zip` |
| `npm run sync-progress` | postup ze Steamu → `public/progress.json`; volby `--steam`, `--account`, `--watch` |
| `npm run import-loc -- <složka>` | převezme oficiální názvy z herního `Loc.csv` do `src/i18n/cs.json` (`--dry` jen vypíše změny) |
| `npm run import-achievements -- seznam.txt` | doplní oficiální názvy a popisy achievementů |

## Stránky

| URL | Obsah |
| --- | --- |
| `/` | 31 dlaždic s příznaky novinek, hledání, filtry (EZIC / tokeny / achievementy / nová pravidla) |
| `/den/1` … `/den/31` | tahák dne: pravidla, kdo předkládá co, doklady, pečetě, události a postavy, EZIC, tokeny, mapa, nástroje, rozpočet |
| `/endingy` | přehled 20 endingů, co už máš (ze hry / ručně), podmínky, originální texty, počítadlo EZIC |
| `/achievementy` | návod ke 13 achievementům, doporučené průchody, checklist s progresem |
| `/reference` | země a města, okrsky, byty, EZIC a tokeny, všechny doklady, zdroje |

Checklisty se ukládají do `localStorage` (`inspectors-ledger-checklist`), motiv do `inspectors-ledger-theme`.

## Struktura

```
src/
  data/game.json        herní data (viz níže)          data/sprites.ts   výřezy herních spritů pro ikony
  data/model.ts         co platí v den N (nové / jen dnes / naposledy / skončilo)
  i18n/cs.json          texty rozhraní (ui.*) a oficiální názvy ze hry (names.*)
  components/           DocCard, Seal, GameSprite, Icon (pixel art), Check, EzicCounter
  layouts/Base.astro    hlavička, motiv, patička, registrace service workeru
  pages/                index, den/[n], endingy, achievementy, reference
  scripts/              klientský JS: checklist + postup ze hry, navigace mezi dny, filtr
  styles/               global.css (motivy „Papír“ a „Kukaň“), print.css (A4)
scripts/                import-assets, sync-progress, check-data, check-print, import-loc, import-achievements
public/seals/           vlastní pixel-art pečetě (GOV, padělek)
public/game/            ← vytvoří import-assets z tvé hry (gitignorováno)
```

## Datový model (`src/data/game.json`)

Rozsahy dní: `from` (včetně) a `to` (včetně, `null` = do konce); stav pro den se počítá automaticky.
`"overit": true` = na webu „?“, `"src"` = id zdroje z `meta.sources`.

| Klíč | Popis |
| --- | --- |
| `meta` | počáteční datum, počet dní, `sealsFrom`, `ezicMax`, `sources[]` |
| `countries[]`, `districts[]`, `entrants[]` | země a města vydání pasů, okrsky, kategorie příchozích |
| `tools[]`, `seals[]`, `documents[]` | nástroje, pečetě, doklady (pole, fotka, pečeť, kontroly) |
| `rules[]`, `requirements[]`, `bans[]` | pravidla, „kdo předkládá co“, zákazy a zabavování |
| `economy` | plat, citace, `costs[]`, `apartments[]` |
| `days[]`, `characters[]` | události, postavy a varování po dnech |
| `ezic[]`, `ezicOutcomes[]` | úkoly EZIC (`counts` = počítá se do 0–5) a pásma → endingy |
| `tokens[]`, `achievements[]`, `achievementRoutes[]` | tokeny, achievementy, doporučené průchody |
| `endings[]` | `n` (číslo jako ve hře), `key` (= `end:<key>` v herním `Loc.csv`), `locKey`, `cat`, `title`, `condition` |

Doslovné texty endingů v `game.json` nejsou (hlídá to `check:data`); načítají se z `public/game/loc.json`.

## Přispívání

Opravy dat se zdrojem, chyby i nápady jsou vítané – postup je v [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

Kód je pod licencí [MIT](LICENSE). *Papers, Please* a veškerá jeho grafika, texty a názvy patří Lucasi Popeovi / 3909 LLC
a pod tuto licenci nespadají – viz [NOTICE.md](NOTICE.md).

</details>
