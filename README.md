# Papers, Please – cheat sheet po dnech

Neoficiální fanouškovský tahák, není spojený s autorem hry. Kód je pod licencí MIT ([LICENSE](LICENSE)); grafika, texty a názvy ze hry
patří Lucasi Popeovi / 3909 LLC a v repu nejsou (viz [NOTICE.md](NOTICE.md)).
Šablony dokladů, pečetě a tlačítka nástrojů se berou z grafiky hry (© Lucas Pope / 3909 LLC). Ta **není v repu**
a nikdy se necommituje: každý si ji vytáhne z **vlastní nainstalované kopie hry**.

## Rychlý start (stejný vzhled jako u autora)

Potřebuješ Papers, Please nainstalované ve Steamu a Node.js.

```bash
npm install
npm run dev          # http://localhost:4321
```

`npm run dev` sám (přes `predev`) najde hru ve Steamu, rozbalí z ní grafiku do gitignorovaného `public/game/` a načte
odemčené achievementy do `public/progress.json`. Když hru nenajde (jiná složka Steamu: `npm run import-assets -- --steam "D:\Steam"`,
nebo hra není nainstalovaná), web poběží dál s vlastními SVG doklady a pixel-art ikonami. Build s herní grafikou nikam nezveřejňuj.

## Příkazy

```bash
npm install
npm run dev          # vývojový server na http://localhost:4321 (před startem načte herní grafiku a postup)
npm run build        # statický build do dist/ (vč. dist/sw.js pro offline)
npm run preview      # náhled buildu
npm run check:data   # kontrola dat: odkazy endingů/EZIC/achievementů, zdroje, meze spritů, žádné doslovné texty ze hry
npm run check:print  # (při běžícím preview) ověří, že každý den = 1 strana A4; --pdf uloží PDF do dist-print/
npm run import-loc -- <složka s rozbaleným loc> [--dry]   # převezme názvy z herní lokalizace (Loc.csv)
npm run import-achievements -- seznam.txt [--dry]   # doplní oficiální názvy a popisy achievementů
npm run import-assets [-- <složka s PNG | cs.zip>] [--lang cs] [--steam "D:\Steam"] [--dry]   # rozbalí grafiku z nainstalované hry (loc/<jazyk>.zip) do public/game/
npm run sync-progress [-- --steam "D:\Steam"] [--watch]   # zapíše public/progress.json z lokálního Steamu
```

## Postup ze hry (`sync-progress`)

Skript čte jen lokální soubory Steamu (`appcache/stats/UserGameStats_<účet>_239030.bin` + schéma), nic neposílá ven.
Výsledek `public/progress.json` (gitignorovaný) web načte sám: odemčené achievementy se odškrtnou a označí „ze hry",
endingy se označí jen tehdy, když jim odpovídá konkrétní achievement (Too Honest, Hired Rifle, Member of the Order,
Snowier Pastures, Glory to Arstotzka). Zbylé endingy hra nešifrovaně neukládá (`AppData/Roaming/3909/PapersPlease/*.sav`
jsou šifrované), takže se odškrtávají ručně. Bez `progress.json` je vše jako dřív. `--watch` soubor přepisuje při každé změně.

## Stránky

| URL | Obsah |
| --- | --- |
| `/` | 31 dlaždic, ikonky novinek, hledání, filtry (EZIC / tokeny / nová pravidla) |
| `/den/1` … `/den/31` | tahák dne: nástroje, pravidla, kdo předkládá co, doklady (SVG), pečetě, události, EZIC, tokeny, mapa zákazů, rozpočet; ← → mezi dny; tisk na 1× A4 |
| `/endingy` | přehled 20 endingů (číslování jako ve hře; útěk se počítá 2×: část / celá rodina), co už máš (ze hry / ručně), texty ze hry, filtr podle kategorie, počítadlo EZIC |
| `/achievementy` | návod ke všem achievementům: obecné tipy, doporučené pořadí průchodů, postup ke každému, dny, „lze propásnout“, checklist s progresem, filtry |
| `/reference` | země a města, okrsky, tabulka pravidel, byty, EZIC a tokeny (checklist), všechny doklady |

Checklist (EZIC úkoly a tokeny) se ukládá do `localStorage` (`pp-checklist`), sdílený napříč stránkami, tlačítko reset.
Motiv se ukládá do `pp-theme`. Po první návštěvě běží web offline (service worker precachuje všechny soubory).

## Struktura

```
src/
  data/game.json      – veškerá herní data (viz níže)
  data/model.ts       – typy a výpočty: co platí v den N, co je nové / jen dnes / naposledy / skončilo
  i18n/cs.json        – texty rozhraní (ui.*) a názvy entit (names.*)
  i18n/index.ts       – t('ui.day.title', {n}) a n('docs', 'passport')
  components/         – Icon, DocCard (SVG doklad), Seal, Check, EzicCounter
  layouts/Base.astro  – hlavička, přepínač motivu, patička s poznámkou, registrace SW
  pages/              – index, den/[n], endingy, reference
  scripts/            – klientský JS: checklist, daynav (klávesy, tisk), filter (přehled)
  styles/             – global.css (mobil first, světlý/tmavý), print.css (A4)
  sw-template.js      – šablona service workeru; seznam souborů doplní astro.config.mjs po buildu
scripts/
  import-loc.ts, loc-map.json – import lokalizace
  check-print.ts              – kontrola tisku všech 31 dní
```

## Datový model (`src/data/game.json`)

Rozsahy dní: `from` (včetně) a `to` (včetně, `null` = do konce). Stav pro daný den se počítá automaticky:
`from == to == den` → „jen dnes“, `from == den` → „NOVÉ“, `to == den` → „dnes naposledy“, `to == den-1` → „přestalo platit“.
Položka s `"overit": true` se na webu zobrazí s otazníkem.

| Klíč | Popis |
| --- | --- |
| `meta` | počáteční datum, počet dní, `sealsFrom` (od kdy panel pečetí), `ezicMax` |
| `countries[]` | `id`, `color`, `cities[]` (id měst vydání pasů) |
| `districts[]` | id okrsků Arstotzky |
| `entrants[]` | kategorie příchozích (citizen, foreigner, worker, diplomat, asylum) |
| `tools[]` | `id`, `icon`, `from` – nástroje a razítka |
| `seals[]` | pečetě (`moa`, `mol`, `foreign`, `forgery`) |
| `documents[]` | `id`, `from`, `to`, `color` (`"country"` = barva podle země), `fields[]` s pozicí v SVG 120×80, `photoBox`, `seal` + `sealBox`, `checks[]` (id kontrol) |
| `rules[]` | `id`, `from`, `to` – text je v `cs.json → names.rules` |
| `requirements[]` | `who` + `doc` + rozsah dní → tabulka „kdo předkládá co“ |
| `bans[]` | `kind` (`country` / `district`), `target`, `action` (`deny`, `search`, `confiscate`, `detain`) → zvýraznění v mapě |
| `economy` | plat za odbaveného, citace, `costs[]` (nájem, jídlo, topení, léky), `apartments[]` (třída, nájem, topení – z herních textů) |
| `days[]` | `n`, `events[]`, `characters[]` ({id, note}), `warnings[]`, `wanted` |
| `characters[]` | postavy (`id`, `name`, `from`) |
| `ezic[]` | `id`, `day`, `task`, `counts` (počítá se do 0–5) |
| `ezicOutcomes[]` | rozsah `min`–`max` splněných úkolů → text a odkazy na endingy |
| `tokens[]` | `id`, `day`, `name`, `how` |
| `achievements[]` | `id`, `name`, `official` / `officialDesc` (anglicky) a `officialCs` / `officialDescCs` (česky) ze hry, `cat`, `days[]`, `missable`, `steps[]`, `tip`, `endings[]` |
| `achievementRoutes[]` | doporučené průchody: `title`, `steps[]`, `covers[]` (id achievementů) |
| `achievementsMeta` | poznámka a obecné tipy |
| `endings[]` | `n`, `key` (klíč `end:<key>` v herním Loc.csv), `cat` (ezic / escape / death / arrest / loyal), `title`, `condition`, `lines[]` (český text konce ze hry) |

**Texty:** rozhraní a názvy (doklady, pole, kontroly, pravidla, města, země, okrsky, pečetě, nástroje) jsou v `cs.json`.
Popisné texty událostí, EZIC úkolů, tokenů a endingů jsou přímo v `game.json` u dat, ke kterým patří.

## Lokalizace ze hry

Hra (Unity, verze 1.4.11.124) drží texty v `PapersPlease_Data/StreamingAssets/loc/<jazyk>.zip`. Archiv rozbal do **vlastní složky mimo repozitář**
(obsahuje i herní grafiku, ta se do webu nikdy nekopíruje) a spusť:

```bash
npm run import-loc -- ../gamedata/cs --dry   # vypíše, co by se přepsalo
npm run import-loc -- ../gamedata/cs         # zapíše do src/i18n/cs.json (záloha cs.backup.json)
```

Skript čte `data/Loc.csv` (`CONTEXT`, `ID` = anglický text, `TEXT` = překlad) a páruje podle `scripts/loc-map.json`
(`"names.<skupina>.<id>": "CONTEXT|ID"`). Názvy dokladů, polí, měst, okrsků, zemí a znění pravidel jsou tak oficiální české
z herního překladu (včetně jeho zkratek, např. „Vých. Grestin“).

## Achievementy

Hra má 13 achievementů: 7 tokenů, 5 endingů a byt třídy 5. Názvy a popisy jsou z herního `Loc.csv` (`achievement:ACH_*`).
Postupy a dny jsou shrnuty z externích průvodců (zdroje jsou na stránce `/achievementy`); Kolechia a United Federation token nemají zatím postup.
Skript `import-achievements` zůstává pro případ, že chceš názvy doplnit ze Steamu ručně.

## Původ dat a co je neověřené

Z herních souborů (verze 1.4.11.124) jsou převzaty:

- **dny pravidel a dokladů** – z denních bulletinů (`bulletin:1A` … `31B`): vstupenka 3, občanský průkaz a vstupní povolení 4, detence 5, pracovní povolení 6,
  skener a prohlídka Kolečanů 7 (jen ten den), diplomaté 8, pečeti 11, doplněk k průkazu 13–26, hledaní 14, zbraň 16, důvod zamítnutí 18,
  zákaz Imporu jen 19, azyl 21, zabavování pasů z Altanu 24–27, zákaz Spojené federace jen 25, očkování proti obrně 26, přístupové povolení 27,
  zabavování všech domácích pasů od 28;
- **pole dokladů** (z `*Inner` kontextů), **názvy** a **texty všech endingů** (`end:*`, 19 textů pro 20 endingů – útěk má jeden společný), **13 achievementů**, byty (nájem a topení), znění EZIC vzkazů.

Herní soubory **neobsahují** dny příběhových událostí (EZIC úkoly, tokeny, postavy, hranice počtu EZIC úkolů pro jednotlivé endingy, den zavedení váhy a otisků prstů,
počáteční nájem/jídlo/topení). To je v kódu hry, ne v textech – zůstává odvozené z průvodců a v UI označené `overit` („?“).
Hra v textech nezmiňuje celkový počet endingů; nalezeno je 19 různých textů konců.
Příjmení postav (Costava, Volda, Katsenja) v souborech nejsou; jména Corman Drex, Dimitri, Dari Ludum, Calensk a Khaled Istom ano.

## Kvalita

- Lighthouse (desktop, lokálně): výkon / přístupnost / best practices 100. SEO 60 jen kvůli záměrnému `noindex`.
- Klientský JS jen: checklist, navigace mezi dny, filtr přehledu, přepínač motivu, registrace SW.
