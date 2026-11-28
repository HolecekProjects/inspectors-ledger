# Změny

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
