/**
 * Ověří, že se každá stránka dne vejde při tisku na jednu A4.
 * Použití: npm run build && npm run preview (v jiném terminálu) && npm run check:print [-- http://localhost:4321]
 * Bez běžícího serveru načte soubory přímo z dist/ přes file://.
 */
import { chromium } from 'playwright';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import game from '../src/data/game.json' with { type: 'json' };

const baseUrl = process.argv[2]?.replace(/\/$/, '') ?? 'http://localhost:4321';
const outDir = resolve('dist-print');
const savePdf = process.argv.includes('--pdf');

const browser = await chromium.launch();
const page = await browser.newPage();
let failed = 0;
if (savePdf && !existsSync(outDir)) mkdirSync(outDir);
for (const [lang, prefix] of [['cs', '/den/'], ['en', '/en/day/']] as const)
for (let d = 1; d <= game.meta.dayCount; d++) {
  await page.goto(`${baseUrl}${prefix}${d}/`, { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  if (savePdf) writeFileSync(resolve(outDir, `${lang}-den-${d}.pdf`), pdf);
  const ok = pages === 1;
  if (!ok) failed++;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${lang} den ${String(d).padStart(2)}: ${pages} str.`);
}
await browser.close();
console.log(failed ? `\n${failed} dní přetéká přes jednu A4.` : `\nVšech ${game.meta.dayCount} dní v obou jazycích se vejde na jednu A4.`);
process.exit(failed ? 1 : 0);
