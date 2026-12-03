# Upozornění

Tohle je **neoficiální fanouškovský projekt**. Není spojený s autorem hry ani s jejím vydavatelem a nemá jejich schválení.

*Papers, Please* je dílo Lucase Popea (© 3909 LLC). Veškerá grafika, texty a názvy ze hry patří jim a na ně se **nevztahuje licence MIT** z tohoto repozitáře.

## Co v repozitáři je a není

- **Není tu žádná grafika ze hry, žádný font ze hry ani doslovné texty endingů.** Každý uživatel si je vytáhne ze **své vlastní nainstalované kopie hry** příkazem `npm run import-assets` (spouští se sám při `npm run dev`). Výsledek leží v gitignorovaném `public/game/` a nikdy se necommituje ani nešíří.
- Bez nainstalované hry web funguje dál s vlastními SVG doklady a pixel-art ikonami.
- Dvě pečetě (`public/seals/gov.png`, `forgery.png`) jsou vlastní pixel-art kresba; nápisy jsou vykreslené herním písmem, samotné písmo v repu není.
- Pixel-art ikony (`src/components/Icon.astro`) jsou vlastní kresba.

## Zdroje dat

Pravidla a názvy vycházejí z herních souborů (hra 1.4.11.124). Dny událostí, podmínky endingů a úkoly EZIC jsou ověřené podle [Papers Please Wiki](https://papersplease.fandom.com/) (obsah pod licencí CC-BY-SA), převedené vlastními slovy. Konkrétní stránky jsou vypsané na stránce *Reference → Zdroje a ověření* a v poli `meta.sources` v `src/data/game.json`.

Pokud jsi držitelem práv a chceš cokoliv odstranit, napiš do issue a odstraní se to.

---

# Notice (English)

This is an **unofficial fan project**. It is not affiliated with, endorsed by, or connected to the author or publisher of the game.

*Papers, Please* is a work of Lucas Pope (© 3909 LLC). All artwork, texts and names from the game belong to them and are **not covered by the MIT license** of this repository.

## What the repository does and does not contain

- **No artwork from the game, no game font and no verbatim ending texts.** Each user extracts them from **their own installed copy of the game** with `npm run import-assets` (it also runs automatically with `npm run dev`). The result lives in the git-ignored `public/game/` and is never committed or distributed.
- Without the game installed, the site still works with its own SVG documents and pixel-art icons.
- The two seals (`public/seals/gov.png`, `forgery.png`) are original pixel-art drawings; their lettering is rendered with the game font, but the font itself is not in the repo.
- The pixel-art icons (`src/components/Icon.astro`) are original drawings.

## Data sources

Rules and names are based on the game files (game version 1.4.11.124). Event days, ending conditions and EZIC tasks are verified against the [Papers Please Wiki](https://papersplease.fandom.com/) (content under CC-BY-SA) and rewritten in original words. The specific pages are listed on the *Reference → Sources and verification* page and in the `meta.sources` field of `src/data/game.json`.

If you are a rights holder and want anything removed, open an issue and it will be removed.
