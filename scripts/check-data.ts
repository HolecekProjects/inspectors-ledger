/**
 * Kontrola konzistence dat (spouští se i v CI): npm run check:data
 * Hlídá odkazy mezi endingy / EZIC / achievementy / tokeny, existenci zdrojů, meze spritů a to,
 * aby se do repa nedostaly doslovné texty ze hry (`lines`). Neověřené položky jen vypíše.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SPRITES } from '../src/data/sprites';

const g = JSON.parse(readFileSync(resolve('src/data/game.json'), 'utf8'));
const errors: string[] = [];
const fail = (m: string) => errors.push(m);

// endingy: čísla 1..N bez děr, klíče unikátní, žádné doslovné texty
const ns: number[] = g.endings.map((e: { n: number }) => e.n);
ns.forEach((n, i) => { if (n !== i + 1) fail(`endings: očekával jsem n=${i + 1}, je ${n}`); });
const keys = g.endings.map((e: { key: string }) => e.key);
if (new Set(keys).size !== keys.length) fail('endings: duplicitní klíče');
for (const e of g.endings) if ('lines' in e) fail(`endings.${e.key}: obsahuje doslovné texty ze hry (lines) – ty patří do public/game/loc.json`);
const endingNs = new Set(ns);

// EZIC: unikátní id, počítané úkoly = meta.ezicMax, pásma ukazují na existující endingy a pokrývají 0..max
const ezicIds = g.ezic.map((e: { id: string }) => e.id);
if (new Set(ezicIds).size !== ezicIds.length) fail('ezic: duplicitní id');
const counted = g.ezic.filter((e: { counts: boolean }) => e.counts).length;
if (counted !== g.meta.ezicMax) fail(`ezic: počítaných úkolů je ${counted}, meta.ezicMax je ${g.meta.ezicMax}`);
const covered = new Set<number>();
for (const o of g.ezicOutcomes) {
  for (const n of o.endings) if (!endingNs.has(n)) fail(`ezicOutcomes: ending #${n} neexistuje`);
  for (let k = o.min; k <= o.max; k++) { if (covered.has(k)) fail(`ezicOutcomes: počet ${k} je v pásmech dvakrát`); covered.add(k); }
}
for (let k = 0; k <= g.meta.ezicMax; k++) if (!covered.has(k)) fail(`ezicOutcomes: počet úkolů ${k} nemá pásmo`);

// achievementy a tokeny
const achIds = new Set(g.achievements.map((a: { id: string }) => a.id));
if (achIds.size !== g.achievements.length) fail('achievements: duplicitní id');
for (const a of g.achievements) for (const n of a.endings ?? []) if (!endingNs.has(n)) fail(`achievement ${a.id}: ending #${n} neexistuje`);
for (const t of g.tokens) if (!achIds.has(t.id)) fail(`token ${t.id}: chybí odpovídající achievement`);

// zdroje: každé `src` musí být v meta.sources
const srcIds = new Set(g.meta.sources.map((s: { id: string }) => s.id));
let unverified = 0;
(function walk(o: unknown, path: string) {
  if (Array.isArray(o)) o.forEach((v, i) => walk(v, `${path}[${i}]`));
  else if (o && typeof o === 'object') {
    const r = o as Record<string, unknown>;
    if (typeof r.src === 'string' && !srcIds.has(r.src)) fail(`${path}: neznámý zdroj "${r.src}"`);
    if (r.overit === true) unverified++;
    for (const [k, v] of Object.entries(r)) walk(v, path ? `${path}.${k}` : k);
  }
})(g, '');

// lokalizace: cs.json a en.json mají stejné klíče
const csDict = JSON.parse(readFileSync(resolve('src/i18n/cs.json'), 'utf8'));
const enDict = JSON.parse(readFileSync(resolve('src/i18n/en.json'), 'utf8'));
const keysOf = (o: Record<string, unknown>, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keysOf(v as Record<string, unknown>, `${p}${k}.`) : [`${p}${k}`]));
const kCs = new Set(keysOf(csDict)), kEn = new Set(keysOf(enDict));
for (const k of kCs) if (!kEn.has(k)) fail(`en.json: chybí ${k}`);
for (const k of kEn) if (!kCs.has(k)) fail(`en.json: přebývá ${k}`);

// anglické texty vlastní prózy (game.en.json): platná cesta, překlad vznikl z aktuálního českého textu, nic nechybí
const overlay: Record<string, { cs: string; en: string }> = JSON.parse(readFileSync(resolve('src/data/game.en.json'), 'utf8'));
const at = (o: unknown, path: string) => path.replace(/\[(\d+)\]/g, '.$1').split('.').reduce<unknown>((x, k) => (x as Record<string, unknown> | undefined)?.[k], o);
for (const [p, { cs }] of Object.entries(overlay)) {
  const cur = at(g, p);
  if (cur === undefined) fail(`game.en.json: cesta ${p} v game.json neexistuje`);
  else if (cur !== cs) fail(`game.en.json: zastaralý překlad ${p} (český text se mezitím změnil)`);
}
const CZECH = /[ěščřžýáíéůúťďňĚŠČŘŽÝÁÍÉŮÚ„“–]/;
const NOT_TRANSLATED = new Set(['officialCs', 'officialDescCs']); // v angličtině se použije official / officialDesc ze hry
(function walkCz(o: unknown, path: string, key: string) {
  if (NOT_TRANSLATED.has(key)) return;
  if (Array.isArray(o)) o.forEach((v, i) => walkCz(v, `${path}[${i}]`, key));
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walkCz(v, path ? `${path}.${k}` : k, k);
  else if (typeof o === 'string' && CZECH.test(o) && !(path in overlay)) fail(`game.en.json: chybí anglický překlad ${path}`);
})(g, '', '');

// sprity: výřez musí ležet uvnitř sheetu
for (const [id, def] of Object.entries(SPRITES))
  for (const d of Array.isArray(def) ? def : [def])
    if (d.x < 0 || d.y < 0 || d.x + d.w > d.sw || d.y + d.h > d.sh) fail(`sprite ${id}: výřez mimo sheet ${d.file}`);

console.log(`Neověřených položek (označených „?"): ${unverified}`);
if (errors.length) { console.error(`\n${errors.length} chyb v datech:\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log('Data jsou konzistentní.');
