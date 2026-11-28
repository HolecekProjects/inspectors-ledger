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
