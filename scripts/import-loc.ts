/**
 * Import názvů z herní lokalizace (složka loc) do src/i18n/cs.json.
 *
 *   npm run import-loc -- <cesta/k/loc> [--dry]
 *
 * 1. Načte všechny textové soubory ve složce (rekurzivně) a vytáhne páry klíč → text.
 *    Podporované řádky:  KEY=text  |  KEY: text  |  KEY<TAB>text  |  "KEY","text" (CSV)  |  JSON objekty.
 * 2. Pro každou položku ze scripts/loc-map.json (names.<skupina>.<id> → klíč v loc) nahradí text v cs.json.
 *    Pokud mapa nic neuvádí, zkusí se automaticky klíč shodný s id (bez ohledu na velikost písmen a _/-).
 * 3. Před zápisem uloží zálohu cs.backup.json. S --dry jen vypíše změny.
 *
 * Formát herních loc souborů neznám, proto je parser tolerantní – po dodání složky
 * stačí upravit funkci parseLine() nebo vyplnit loc-map.json.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import { join, resolve, extname } from 'node:path';

const [locDir, ...flags] = process.argv.slice(2);
const dry = flags.includes('--dry');
if (!locDir) {
  console.error('Použití: npm run import-loc -- <cesta/k/loc> [--dry]');
  process.exit(1);
}

const csPath = resolve('src/i18n/cs.json');
const mapPath = resolve('scripts/loc-map.json');
const cs = JSON.parse(readFileSync(csPath, 'utf8'));
const map = JSON.parse(readFileSync(mapPath, 'utf8')) as Record<string, Record<string, string>>;
const GROUPS = ['docs', 'fields', 'rules', 'cities', 'countries', 'districts', 'seals'] as const;

const norm = (k: string) => k.toLowerCase().replace(/[^a-z0-9]/g, '');
const unq = (s: string) => s.trim().replace(/^"(.*)"$/, '$1').replace(/""/g, '"').trim();

function parseLine(line: string): [string, string] | null {
  const l = line.trim();
  if (!l || l.startsWith('#') || l.startsWith('//') || l.startsWith(';')) return null;
  let m = l.match(/^"([^"]+)"\s*[,;]\s*"(.*)"$/); // CSV
  if (m) return [m[1], unq(`"${m[2]}"`)];
  m = l.match(/^([\w.\-]+)\s*(?:=|:|\t)\s*(.+)$/);
  if (m) return [m[1], unq(m[2])];
  return null;
}

function flatten(obj: unknown, prefix = '', out: Map<string, string> = new Map()) {
  if (typeof obj === 'string') out.set(prefix, obj);
  else if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  return out;
}

const entries = new Map<string, string>();
const walk = (dir: string) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!['.txt', '.csv', '.tsv', '.ini', '.json', '.loc', ''].includes(extname(f).toLowerCase())) continue;
    const text = readFileSync(p, 'utf8').replace(/^﻿/, '');
    if (extname(f).toLowerCase() === 'json') {
      try { flatten(JSON.parse(text)).forEach((v, k) => entries.set(k, v)); continue; } catch { /* není JSON */ }
    }
    for (const line of text.split(/\r?\n/)) {
      const kv = parseLine(line);
      if (kv) entries.set(kv[0], kv[1]);
    }
  }
};
walk(resolve(locDir));
const byNorm = new Map([...entries].map(([k, v]) => [norm(k.split('.').pop()!), v]));
console.log(`Načteno ${entries.size} řetězců z ${locDir}`);

let changed = 0;
for (const g of GROUPS) {
  const target = cs.names[g] as Record<string, string>;
  for (const id of Object.keys(target)) {
    const locKey = map[g]?.[id];
    const value = locKey ? entries.get(locKey) : byNorm.get(norm(id));
    if (value && value !== target[id]) {
      console.log(`  ${g}.${id}: "${target[id]}" → "${value}"`);
      target[id] = value;
      changed++;
    }
  }
}

if (dry) { console.log(`\n(dry) ${changed} změn by bylo zapsáno.`); process.exit(0); }
if (changed) {
  copyFileSync(csPath, csPath.replace(/\.json$/, '.backup.json'));
  writeFileSync(csPath, JSON.stringify(cs, null, 2) + '\n');
}
console.log(`\nHotovo: ${changed} změn. Záloha: src/i18n/cs.backup.json`);
