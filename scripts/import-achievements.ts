/**
 * Doplní oficiální názvy a popisy achievementů do src/data/game.json.
 *
 *   npm run import-achievements -- seznam.txt [--dry]
 *
 * Vstup (libovolný z formátů):
 *   - CSV / TSV:   Název;Popis   nebo   Název<TAB>Popis
 *   - Text zkopírovaný ze stránky achievementů na Steamu: bloky řádků
 *       12.3%            (volitelné procento)
 *       Název
 *       Popis
 *     oddělené prázdným řádkem nebo procentem.
 *
 * Párování na existující položky: scripts/achievements-map.json  { "Oficiální název": "ach-id" }.
 * Nespárované achievementy se přidají jako nové (kategorie "other", bez dnů) – postup k nim pak doplň ručně.
 */
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const [file, ...flags] = process.argv.slice(2);
const dry = flags.includes('--dry');
if (!file) { console.error('Použití: npm run import-achievements -- seznam.txt [--dry]'); process.exit(1); }

const gamePath = resolve('src/data/game.json');
const mapPath = resolve('scripts/achievements-map.json');
const game = JSON.parse(readFileSync(gamePath, 'utf8'));
const map: Record<string, string> = existsSync(mapPath) ? JSON.parse(readFileSync(mapPath, 'utf8')) : {};

const raw = readFileSync(resolve(file), 'utf8').replace(/^﻿/, '').replace(/\r/g, '');
const pct = /^\d+([.,]\d+)?\s*%$/;
const items: { name: string; desc: string }[] = [];
const lines = raw.split('\n').map((l) => l.trim());

if (lines.some((l) => /[;\t]/.test(l))) {
  for (const l of lines) {
    const [name, desc = ''] = l.split(/[;\t]/).map((x) => x.trim().replace(/^"|"$/g, ''));
    if (name) items.push({ name, desc });
  }
} else {
  let block: string[] = [];
  const flush = () => { if (block.length) items.push({ name: block[0], desc: block.slice(1).join(' ') }); block = []; };
  for (const l of lines) {
    if (!l || pct.test(l)) { flush(); continue; }
    block.push(l);
  }
  flush();
}
console.log(`Načteno ${items.length} achievementů.`);

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
let updated = 0, added = 0;
for (const it of items) {
  const id = map[it.name];
  const target = id
    ? game.achievements.find((a: { id: string }) => a.id === id)
    : game.achievements.find((a: { official?: string }) => a.official && norm(a.official) === norm(it.name));
  if (target) {
    target.official = it.name;
    if (it.desc) target.officialDesc = it.desc;
    updated++;
    console.log(`  ✓ ${target.id} ← ${it.name}`);
  } else {
    const newId = 'ach-' + norm(it.name).slice(0, 30);
    if (game.achievements.some((a: { id: string }) => a.id === newId)) continue;
    game.achievements.push({ id: newId, name: it.name, official: it.name, officialDesc: it.desc, cat: 'other', days: [], missable: false, steps: ['Postup doplň ručně v game.json.'], overit: true });
    added++;
    console.log(`  + ${newId} (nový, doplň postup / namapuj v achievements-map.json)`);
  }
}

if (dry) { console.log(`\n(dry) aktualizováno ${updated}, nových ${added}.`); process.exit(0); }
copyFileSync(gamePath, gamePath.replace(/\.json$/, '.backup.json'));
writeFileSync(gamePath, JSON.stringify(game, null, 2) + '\n');
console.log(`\nHotovo: aktualizováno ${updated}, nových ${added}. Záloha: src/data/game.backup.json`);
