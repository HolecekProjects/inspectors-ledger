<p align="center">
  <img src="docs/screenshots/prehled.webp" alt="Přehled 31 dní na hranici v tmavém motivu" width="860">
</p>

<h1 align="center">Papers, Please – cheat sheet po dnech</h1>

<p align="center">
  Tahák na každý den hry: pravidla, doklady, pečetě, EZIC, tokeny, endingy a achievementy.<br>
  Grafiku a texty si vezme z <strong>tvé vlastní</strong> nainstalované hry. Na jednu stránku A4 na den.
</p>

<p align="center">
  <a href="https://github.com/HolecekProjects/papers-please/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/HolecekProjects/papers-please/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="Licence MIT (jen kód)" src="https://img.shields.io/badge/licence-MIT%20(k%C3%B3d)-3a2f2a"></a>
  <a href="CHANGELOG.md"><img alt="Verze" src="https://img.shields.io/badge/verze-1.5.1-8e1f2f"></a>
  <img alt="Astro 7" src="https://img.shields.io/badge/Astro-7-2d6b3c">
</p>

> **Neoficiální fanouškovský projekt.** Není spojený s Lucasem Popem ani 3909 LLC. Repo neobsahuje žádnou grafiku, font ani doslovné texty ze hry – viz [NOTICE.md](NOTICE.md).
>
> *English: an unofficial day-by-day cheat sheet for Papers, Please, in Czech and English (`/en/`). It ships no game assets; it extracts graphics and ending texts from your own installed copy of the game at startup – in English, exactly like the game.*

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

> Tahle větev je pro **Linux**. Pro Windows je větev [`windows`](https://github.com/HolecekProjects/papers-please/tree/windows).

Potřebuješ Node.js 22.23+ (např. přes [nvm](https://github.com/nvm-sh/nvm): `nvm install 24`) a (volitelně)
*Papers, Please* ze Steamu – nativní linuxovou verzi i verzi spouštěnou přes Proton.

```bash
git clone -b linux https://github.com/HolecekProjects/papers-please.git
cd papers-please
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

Checklisty se ukládají do `localStorage` (`pp-checklist`), motiv do `pp-theme`.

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
