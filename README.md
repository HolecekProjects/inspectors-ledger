# Papers, Please – cheat sheet po dnech

Neoficiální fanouškovský tahák pro osobní použití. **Nešířit.**
Neobsahuje žádné herní grafiky: ikony, doklady, razítka i pečetě jsou vlastní vektorová SVG.

## Příkazy

```bash
npm install
npm run dev          # vývojový server na http://localhost:4321
npm run build        # statický build do dist/ (vč. dist/sw.js pro offline)
npm run preview      # náhled buildu
npm run check:print  # (při běžícím preview) ověří, že každý den = 1 strana A4; --pdf uloží PDF do dist-print/
npm run import-loc -- <cesta/k/loc> [--dry]   # převezme názvy z herní lokalizace
npm run import-achievements -- seznam.txt [--dry]   # doplní oficiální názvy a popisy achievementů
```

## Stránky

| URL | Obsah |
| --- | --- |
| `/` | 31 dlaždic, ikonky novinek, hledání, filtry (EZIC / tokeny / nová pravidla) |
| `/den/1` … `/den/31` | tahák dne: nástroje, pravidla, kdo předkládá co, doklady (SVG), pečetě, události, EZIC, tokeny, mapa zákazů, rozpočet; ← → mezi dny; tisk na 1× A4 |
| `/endingy` | 20 endingů, filtr podle kategorie, počítadlo EZIC |
| `/achievementy` | návod ke všem achievementům: obecné tipy, doporučené pořadí průchodů, postup ke každému, dny, „lze propásnout“, checklist s progresem, filtry |
| `/reference` | země a města, okrsky, tabulka pravidel, EZIC a tokeny (checklist), všechny doklady |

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
| `economy` | plat za odbaveného, citace, `costs[]` (nájem, jídlo, topení, léky) |
| `days[]` | `n`, `events[]`, `characters[]` ({id, note}), `warnings[]`, `wanted` |
| `characters[]` | postavy (`id`, `name`, `from`) |
| `ezic[]` | `id`, `day`, `task`, `counts` (počítá se do 0–5) |
| `ezicOutcomes[]` | rozsah `min`–`max` splněných úkolů → text a odkazy na endingy |
| `tokens[]` | `id`, `day`, `name`, `how` |
| `achievements[]` | `id`, `name` (pracovní), `official` / `officialDesc` (z importu), `cat`, `days[]`, `missable`, `steps[]`, `tip`, `endings[]` |
| `achievementRoutes[]` | doporučené průchody: `title`, `steps[]`, `covers[]` (id achievementů) |
| `achievementsMeta` | poznámka a obecné tipy |
| `endings[]` | `n`, `cat` (ezic / escape / death / arrest / loyal), `title`, `condition` |

**Texty:** rozhraní a názvy (doklady, pole, kontroly, pravidla, města, země, okrsky, pečetě, nástroje) jsou v `cs.json`.
Popisné texty událostí, EZIC úkolů, tokenů a endingů jsou přímo v `game.json` u dat, ke kterým patří.

## Lokalizace ze hry

`npm run import-loc -- ./loc --dry` vypíše, co by se přepsalo. Klíče se párují podle `scripts/loc-map.json`
(`names.<skupina>.<id>` → klíč v loc), jinak automaticky podle shody id. Formát herních loc souborů zatím neznám,
parser bere `KEY=text`, `KEY: text`, TSV, CSV i JSON; po dodání složky může být potřeba doladit `parseLine()`.

## Achievementy ze Steamu

Hra má 13 achievementů (7 tokenů + 6 příběhových); aktuální data jsou shrnuta z externích průvodců (zdroje jsou na stránce `/achievementy`).
Kolechia a United Federation token nemají zatím postup. Oficiální popisy můžeš doplnit: zkopíruj seznam ze stránky achievementů hry na Steamu do textového souboru (procento / název / popis po řádcích,
nebo CSV `Název;Popis`) a spusť `npm run import-achievements -- seznam.txt --dry`. Párování na připravené návody
nastav v `scripts/achievements-map.json` (`{"Oficiální název": "ach-elisa"}`); nespárované se přidají jako nové položky.

## Upozornění k datům

Herní data jsou sestavena z paměti, ne z herních souborů ani wiki – dny zavedení některých pravidel, EZIC úkoly,
tokeny a číslování endingů je nutné ověřit (označeno `overit`).

## Kvalita

- Lighthouse (desktop, lokálně): výkon / přístupnost / best practices 100. SEO 60 jen kvůli záměrnému `noindex`.
- Klientský JS jen: checklist, navigace mezi dny, filtr přehledu, přepínač motivu, registrace SW.
