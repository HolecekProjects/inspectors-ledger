/**
 * Připraví grafiku ze hry pro web: zkopíruje PNG do public/game/ (gitignorováno, grafika patří autorovi hry).
 *
 *   npm run import-assets [-- <složka s PNG | cesta k <jazyk>.zip>] [--lang cs] [--steam "D:\Steam"] [--dry] [--if-missing] [--quiet]
 *
 * Bez argumentu skript sám najde TVOJI nainstalovanou hru (Steam, appid 239030) a rozbalí z ní
 * PapersPlease_Data/StreamingAssets/loc/<jazyk>.zip – nic se nestahuje a nic se nešíří, každý používá vlastní kopii hry.
 * Bez hry se web postaví dál (vlastní SVG doklady a pixel-art ikony).
 *
 *   --lang        jazyk grafiky (výchozí cs; hra má cs, en, de, …)
 *   --if-missing  nedělej nic, když už public/game existuje; chybějící hra není chyba (používá predev/prebuild)
 *   --quiet       jen jeden řádek výstupu
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { findGameZip } from './steam';

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(`--${n}`);
const opt = (n: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const optValues = new Set(['--lang', '--steam', '--out'].flatMap((o) => (args.includes(o) ? [args[args.indexOf(o) + 1]] : [])));
const positional = args.find((a) => !a.startsWith('--') && !optValues.has(a));
// jazyky grafiky a textů: výchozí čeština i angličtina (každý do public/game/<jazyk>/); s cestou-argumentem jen jeden
const langs = opt('lang') ? [opt('lang')!] : positional ? ['cs'] : ['cs', 'en'];
const dry = flag('dry');
const quiet = flag('quiet') || flag('if-missing');
const out = resolve(opt('out') ?? 'public/game');
const say = (m: string) => { if (!quiet) console.log(m); };
const soft = flag('if-missing') || flag('quiet'); // chybějící hra není chyba

if (flag('if-missing') && langs.every((l) => existsSync(join(out, l, 'papers')))) process.exit(0);

// ---- minimální čtečka ZIPu (bez závislostí): uložené i deflate položky ----
type ZipEntry = { name: string; get: () => Buffer };
function readZip(buf: Buffer): ZipEntry[] {
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocd < 0) throw new Error('Soubor není platný ZIP.');
  const total = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const entries: ZipEntry[] = [];
  for (let i = 0; i < total; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Poškozený ZIP (centrální adresář).');
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20);
    const nlen = buf.readUInt16LE(p + 28), elen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32);
    const lho = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nlen);
    entries.push({
      name,
      get: () => {
        const start = lho + 30 + buf.readUInt16LE(lho + 26) + buf.readUInt16LE(lho + 28);
        const raw = buf.subarray(start, start + csize);
        if (method === 0) return Buffer.from(raw);
        if (method === 8) return inflateRawSync(raw);
        throw new Error(`Nepodporovaná komprese ${method} u ${name}`);
      },
    });
    p += 46 + nlen + elen + clen;
  }
  return entries;
}

// ---- zdroj: argument (složka / zip), nebo nainstalovaná hra, nebo vývojová složka ../gamedata/<jazyk> ----
type Job = { to: string; read: () => Buffer };
// Pojistka proti path traversal: žádné `\`, `..` ani dvojtečky (Windows) v názvu položky.
const isGameImage = (rel: string) => !/[\\:]|(^|\/)\.\.(\/|$)/.test(rel) && /^(papers\/)?[^/]+\.png$/i.test(rel);
function jobsFromZip(zipPath: string, dest: string): Job[] {
  return readZip(readFileSync(zipPath))
    .map((e) => ({ rel: e.name.replace(/^\/+/, ''), e }))
    .filter(({ rel }) => isGameImage(rel))
    .map(({ rel, e }) => ({ to: join(dest, rel), read: e.get }));
}
function jobsFromDir(dir: string, dest: string): Job[] {
  const jobs: Job[] = [];
  const pngs = (d: string) => (existsSync(d) ? readdirSync(d).filter((f) => f.toLowerCase().endsWith('.png') && statSync(join(d, f)).isFile()) : []);
  for (const f of pngs(dir)) jobs.push({ to: join(dest, f), read: () => readFileSync(join(dir, f)) });
  for (const f of pngs(join(dir, 'papers'))) jobs.push({ to: join(dest, 'papers', f), read: () => readFileSync(join(dir, 'papers', f)) });
  return jobs;
}

/** Plán pro jeden jazyk: odkud (zip / složka) a co zkopírovat do public/game/<jazyk>/. */
type Plan = { lang: string; source: string; jobs: Job[] };
const plans: Plan[] = [];
for (const l of langs) {
  const dest = join(out, l);
  let source: string | undefined; let jobs: Job[] = [];
  if (positional) {
    source = resolve(positional);
    if (!existsSync(source)) { console.error(`Zdroj ${source} neexistuje.`); process.exit(1); }
    jobs = source.toLowerCase().endsWith('.zip') ? jobsFromZip(source, dest) : jobsFromDir(source, dest);
  } else {
    source = findGameZip(l, opt('steam'));
    if (source) jobs = jobsFromZip(source, dest);
    else if (existsSync(resolve(`../gamedata/${l}`))) { source = resolve(`../gamedata/${l}`); jobs = jobsFromDir(source, dest); }
  }
  if (source && jobs.length) plans.push({ lang: l, source, jobs });
}

// ---- texty endingů z herní lokalizace (data/Loc.csv, řádky `end:<klíč>`) → public/game/loc.json ----
// Doslovné texty hry se do repa nedávají; každý si je vytáhne ze své kopie hry.
function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let f = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; if (row.length > 1) rows.push(row); row = []; }
    else f += c;
  }
  if (f || row.length) { row.push(f); if (row.length > 1) rows.push(row); }
  return rows;
}
function readLocCsv(source: string): string | undefined {
  if (source.toLowerCase().endsWith('.zip')) {
    const e = readZip(readFileSync(source)).find((x) => /^\/?data\/Loc\.csv$/i.test(x.name));
    return e ? e.get().toString('utf8') : undefined;
  }
  const f = join(source, 'data', 'Loc.csv');
  return existsSync(f) ? readFileSync(f, 'utf8') : undefined;
}
function endingTexts(csv: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [ctx, , text] of parseCsv(csv.replace(/^﻿/, ''))) {
    if (!ctx.startsWith('end:')) continue;
    (out[ctx.slice(4)] ??= []).push(text);
  }
  return out;
}

if (!plans.length) {
  const msg = `Hru Papers, Please jsem nenašel (Steam, appid 239030) – web poběží s vlastními SVG doklady a pixel-art ikonami. Jinou cestu zadej: npm run import-assets -- --steam "D:\\Steam"`;
  if (soft) { console.log(msg); process.exit(0); }
  console.error(msg); process.exit(1);
}
if (dry) { for (const p of plans) console.log(`[dry] ${p.lang}: zkopíroval bych ${p.jobs.length} souborů z ${p.source} do ${join(out, p.lang)}`); process.exit(0); }

rmSync(out, { recursive: true, force: true });
for (const p of plans) {
  const dest = join(out, p.lang);
  mkdirSync(join(dest, 'papers'), { recursive: true });
  for (const j of p.jobs) { mkdirSync(dirname(j.to), { recursive: true }); writeFileSync(j.to, j.read()); }
  const locCsv = readLocCsv(p.source);
  if (locCsv) writeFileSync(join(dest, 'loc.json'), JSON.stringify({ lang: p.lang, endings: endingTexts(locCsv) }, null, 1));
}
writeFileSync(join(out, 'README.txt'), 'Grafika ze hry Papers, Please (c) Lucas Pope / 3909 LLC, vytažená z TVÉ nainstalované kopie. Jen pro osobní použití, nešířit. Složka je v .gitignore.\n');
console.log(`Grafika ze hry: ${plans.map((p) => `${p.lang} ${p.jobs.length} souborů`).join(', ')} (${plans[0].source.replace(/[\\/][^\\/]+$/, '')}) → ${out}`);
