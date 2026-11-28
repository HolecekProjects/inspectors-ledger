# Přispívání

Díky, že chceš pomoct! Nejcennější jsou **opravy dat se zdrojem** – na věrnosti hře tady záleží nejvíc.

## Pravidla, která neporušuj

1. **Žádná grafika, fonty ani doslovné texty ze hry v repu.** Všechno herní si každý bere ze své kopie hry (`npm run import-assets` → gitignorované `public/game/`).
2. **Údaje z wiki piš vlastními slovy** a uveď zdroj (wiki je pod CC-BY-SA, text nekopíruj).
3. **Herní soubory mají přednost před wiki.** Když se liší, platí hra.

## Oprava dat

1. Najdi položku v `src/data/game.json` (pravidla, dny, EZIC, endingy, tokeny…).
2. Oprav ji, přidej / uprav `"src"` (id z `meta.sources`; nový zdroj do `meta.sources` přidej) a smaž `"overit": true`, pokud je teď ověřená.
3. Spusť kontroly (níže) a pošli pull request s odkazem na zdroj.

Nemáš čas na PR? Otevři issue **Oprava dat** – stačí napsat, co je špatně a odkud to víš.

## Před pull requestem

```bash
npm run check:data   # odkazy, zdroje, sprity, žádné texty ze hry
npm run build        # musí projít i bez nainstalované hry
npm run dev          # a v jiném terminálu:
npm run check:print  # každý den se vejde na A4
```

Kód: TypeScript / Astro, texty rozhraní v `src/i18n/cs.json`, žádné nové závislosti bez dobrého důvodu.
