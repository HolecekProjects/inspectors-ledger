# Změny

## 1.6.0
- **Nový název: Inspector's Ledger.** Repo `HolecekProjects/inspectors-ledger` (staré adresy `papers-please` GitHub přesměruje), balíček `inspectors-ledger`, titulek webu, hlavička, manifest a spouštěč.
- Klíče v prohlížeči `inspectors-ledger-*` místo `pp-*`; odškrtnutý postup a motiv se ze starých klíčů převedou samy, staré offline cache service worker smaže.
- **Nové screenshoty** v README (čeština i angličtina, desktop i mobil) s novým logem; nafocené z verze bez herních souborů, takže na nich není žádná grafika ani text ze hry.
- `NOTICE.md` má i anglický překlad pro držitele práv.
- `import-assets` odmítne v ZIPu názvy se zpětným lomítkem, dvojtečkou nebo `..` (pojistka proti zápisu mimo cílovou složku na Windows).

## 1.5.1
- Spouštěč bez příkazové řádky: `start.cmd` (Windows, dvojklik) a `start.sh` (Linux) – nainstaluje závislosti, spustí server a otevře prohlížeč.

## 1.5.0
- **Anglická verze** na `/en/` (stejně jako hra): názvy dokladů, polí, měst a pravidel z anglické lokalizace hry, texty endingů a grafika (doklady, tlačítka, razítka, pečetě) z `en.zip` tvé hry; rozhraní a vlastní texty (podmínky, postupy, poznámky) přeložené. Datum jako v anglickém bulletinu (11.23.1982).
- Přepínač jazyka v hlavičce, `hreflang`, postup (checklist) je společný pro oba jazyky.
- `import-assets` rozbalí češtinu i angličtinu do `public/game/<jazyk>/`.
- Kontroly: `check:data` hlídá shodu klíčů `cs.json`/`en.json` a zastaralé či chybějící překlady, `npm test` ověřuje oba jazyky, `check:print` tiskne oba jazyky.

## 1.4.1
- **Ověřeno 7 z posledních 8 položek** (Papers Please Wiki), neověřená zůstává jen cena léků.
- **Opravy:** Sergiu se představí ve dni 17 (ne 4) a ve dni 25 ti dá medailonek; Elisa (Kolečanka, ne Republijka) přijde ve dni 26; Dari Ludum je ve dni 6 (ne 13) – obchodník s lidmi, kterého můžeš zadržet; displej váhy je v budce od dne 1.
- Kontrola přístupnosti (Lighthouse): 100 na přehledu, dni, endingech, achievementech i referenci, světlý i tmavý motiv, desktop i mobil.

## 1.4.0
- **Dvě větve:** `windows` a `linux` (stejný kód, návod a CI pro daný systém).
- **Linux:** hledání Steamu na Linuxu (nativní `~/.local/share/Steam`, `~/.steam`, Flatpak, Snap) i na macOS; nově i v `sync-progress`, který dřív hledal jen na Windows. Společný modul `scripts/steam.ts`.
- **Test importu** (`npm test`): falešná instalace Steamu se syntetickým zipem ověří hledání hry, další knihovny Steamu, rozbalení obrázků a textů endingů – bez herních souborů, i v CI.
- `import-assets --out <složka>`.

## 1.3.0
- **Připraveno na zveřejnění:** nové README se screenshoty (z verze bez herních souborů), CONTRIBUTING, šablony issues (oprava dat, chyba) a pull requestů, metadata v `package.json`.
- **Bezpečnost:** Astro 5 → 7 (`npm audit` bez zranitelností); vyžaduje Node.js 22.23+, CI běží na Node 24.

## 1.2.0
- **Ověřená data:** úkoly EZIC, pásma endingů, náklady, tokeny, achievementy a většina postav ověřena podle wiki a herních souborů; z 54 neověřených položek zůstalo 8 (označené „?"). Každá ověřená položka má pole `src`.
- **Oprava EZIC:** počítá se 5 úkolů (Saratov 11, Graire 14, Escalli 17, Istom 20, Kallo 27); 0 úkolů = Glory to Arstotzka (#20), 1–3 = #17, 4–5 = #19/#14/#15. První kontakt s Cormanem je den 8.
- **Doslovné texty endingů už nejsou v repu:** čtou se z tvé hry (`public/game/loc.json`, vytvoří `npm run import-assets`). Útěk má v textu `<br>` zalomení jako ve hře.
- Stránka *Reference → Zdroje a ověření*.
- LICENSE (MIT na kód), NOTICE, `.gitattributes`, kontrola dat (`npm run check:data`) a CI.

## 1.1.0
- Grafika ze hry se načítá z vlastní kopie hry (`npm run dev`); větší dlaždice dnů.

## 1.0.0
- Nový design, 20 endingů, pixel-art ikony, postup ze Steamu.
