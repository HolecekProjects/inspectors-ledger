/**
 * Zkopíruje skutečnou grafiku ze hry (už vytažené PNG ve ../gamedata/<jazyk>) do public/game/,
 * odkud ji web používá (např. šablony dokladů v DocCard).
 *
 *   npm run import-assets [-- <složka s PNG> ] [--dry]
 *
 * Výchozí zdroj: ../gamedata/cs (česká lokalizace). Výstup public/game/ je v .gitignore – grafika
 * patří autorovi hry, proto se nikdy necommituje ani nešíří. Bez ní web funguje dál (vlastní SVG).
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const srcArg = args.find((a) => !a.startsWith('--'));
const src = resolve(srcArg ?? '../gamedata/cs');
const out = resolve('public/game');

if (!existsSync(src)) {
  console.error(`Zdroj ${src} neexistuje. Použití: npm run import-assets -- <složka s PNG>`);
  process.exit(1);
}

const pngs = (dir: string) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.png')) : []);
const jobs: { from: string; to: string }[] = [];
for (const f of pngs(src)) jobs.push({ from: join(src, f), to: join(out, f) });
for (const f of pngs(join(src, 'papers'))) jobs.push({ from: join(src, 'papers', f), to: join(out, 'papers', f) });

if (!jobs.length) { console.error('Ve zdroji nejsou žádné PNG.'); process.exit(1); }
if (dry) { console.log(`[dry] zkopíroval bych ${jobs.length} souborů do ${out}`); process.exit(0); }

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'papers'), { recursive: true });
for (const j of jobs) copyFileSync(j.from, j.to);
writeFileSync(join(out, 'README.txt'), 'Grafika ze hry Papers, Please (c) Lucas Pope / 3909 LLC. Jen pro osobní použití, nešířit. Složka je v .gitignore.\n');
console.log(`Zkopírováno ${jobs.length} souborů z ${src} do ${out}`);
