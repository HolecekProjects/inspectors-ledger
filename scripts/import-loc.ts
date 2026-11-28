/**
 * Import názvů z herní lokalizace do src/i18n/cs.json.
 *
 *   npm run import-loc -- <složka s rozbaleným loc> [--dry]
 *
 * Vstup: rozbalený archiv jazyka ze hry, tj. PapersPlease_Data/StreamingAssets/loc/<jazyk>.zip.
 * Čte soubor data/Loc.csv (sloupce CONTEXT, ID, TEXT; ID = anglický text, TEXT = překlad;
 * hodnoty jsou v uvozovkách a mohou obsahovat zalomení řádku). Složka může být i ta, kde přímo leží Loc.csv.
 *
 * Mapování je v scripts/loc-map.json: "names.<skupina>.<id>": "CONTEXT|ID" (nebo pole víc řádků spojených mezerou).
 * HTML značky (<br>, <span>) se odstraní, VERZÁLKY v polích „fields“ a „rules“ se převedou na větu.
 * Před zápisem se uloží záloha cs.backup.json. S --dry se jen vypíše, co by se změnilo.
 */
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [locDir, ...flags] = process.argv.slice(2);
const dry = flags.includes('--dry');
if (!locDir) {
  console.error('Použití: npm run import-loc -- <složka s rozbaleným loc> [--dry]');
  process.exit(1);
}

const base = resolve(locDir);
const csvPath = [join(base, 'data', 'Loc.csv'), join(base, 'Loc.csv')].find(existsSync);
if (!csvPath) {
  console.error(`Soubor Loc.csv nenalezen v ${base}`);
  process.exit(1);
}

/** Minimální CSV parser: hodnoty v uvozovkách ("" = uvozovka), čárka, mezera za čárkou, zalomení v hodnotě. */
function parseCsv(src: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    while (src[i] === ' ' || src[i] === '\t') i++;
    let field = '';
    if (src[i] === '"') {
      i++;
      while (i < n) {
        if (src[i] === '"') {
          if (src[i + 1] === '"') { field += '"'; i += 2; continue; }
          i++;
          break;
        }
        field += src[i++];
      }
      while (i < n && src[i] !== ',' && src[i] !== '\n' && src[i] !== '\r') i++;
    } else {
      while (i < n && src[i] !== ',' && src[i] !== '\n' && src[i] !== '\r') field += src[i++];
    }
    row.push(field);
    if (src[i] === ',') { i++; continue; }
    if (src[i] === '\r') i++;
    if (src[i] === '\n') i++;
    rows.push(row);
    row = [];
  }
  if (row.length) rows.push(row);
  return rows.filter((r) => r.length >= 3);
}

const text = readFileSync(csvPath, 'utf8').replace(/^﻿/, '');
const loc = new Map<string, string>();
for (const [context, id, value] of parseCsv(text).slice(1)) {
  const key = `${context}|${id}`;
  if (!loc.has(key)) loc.set(key, value);
}
console.log(`Načteno ${loc.size} řetězců z ${csvPath}`);

const csPath = resolve('src/i18n/cs.json');
const mapPath = resolve('scripts/loc-map.json');
const cs = JSON.parse(readFileSync(csPath, 'utf8'));
const map = JSON.parse(readFileSync(mapPath, 'utf8')) as Record<string, string | string[] | Record<string, string>>;
const fixes = (map._fixes ?? {}) as Record<string, string>;

const stripTags = (s: string) => s.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const sentence = (s: string) => (s === s.toUpperCase() && s !== s.toLowerCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s);
const applyFixes = (s: string) => Object.entries(fixes).reduce((acc, [bad, good]) => acc.split(bad).join(good), s);
const lookup = (ref: string) => loc.get(ref) ?? loc.get(ref.replace(/<br>/g, '\n')) ?? loc.get(ref.replace(/<br>/g, ' '));

let changed = 0;
let missing = 0;
for (const [path, ref] of Object.entries(map)) {
  if (path.startsWith('_')) continue;
  const [, group, id] = path.split('.');
  const target = cs.names?.[group] as Record<string, string> | undefined;
  if (!target || !(id in target)) continue;
  const refs = Array.isArray(ref) ? ref : [ref as string];
  const parts = refs.map(lookup);
  if (parts.some((p) => p === undefined)) {
    console.warn(`  ! ${path}: v Loc.csv chybí ${refs.filter((_, k) => parts[k] === undefined).join(', ')}`);
    missing++;
    continue;
  }
  let value = applyFixes(stripTags(parts.join(' '))).replace(/:$/, '');
  if (group === 'fields' || group === 'rules') value = sentence(value);
  if (value && value !== target[id]) {
    console.log(`  ${group}.${id}: "${target[id]}" → "${value}"`);
    target[id] = value;
    changed++;
  }
}

if (dry) {
  console.log(`\n(dry) ${changed} změn by bylo zapsáno, ${missing} klíčů chybí.`);
  process.exit(0);
}
if (changed) {
  copyFileSync(csPath, csPath.replace(/\.json$/, '.backup.json'));
  writeFileSync(csPath, JSON.stringify(cs, null, 2) + '\n');
}
console.log(`\nHotovo: ${changed} změn, ${missing} klíčů chybí.${changed ? ' Záloha: src/i18n/cs.backup.json' : ''}`);
