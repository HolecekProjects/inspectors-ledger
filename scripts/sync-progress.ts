/**
 * Načte z lokálního Steamu, které achievementy už máš odemčené, a zapíše public/progress.json.
 * Web ho při načtení stránky sám najde a označí hotové achievementy (a endingy, které se z nich dají spolehlivě poznat).
 *
 *   npm run sync-progress [-- --steam "D:\Steam"] [--account <steamID3>] [--watch] [--dump]
 *
 * Zdroje (vše jen čtení, nic se nikam neposílá):
 *   <Steam>/appcache/stats/UserGameStatsSchema_239030.bin   – které jméno patří kterému bitu
 *   <Steam>/appcache/stats/UserGameStats_<účet>_239030.bin  – odemčené bity + časy odemčení
 *
 * Endingy: hra je jinak neukládá nešifrovaně (AppData/Roaming/3909/PapersPlease/*.sav jsou šifrované),
 * proto se endingy berou jen z achievementů, které odpovídají jednomu konkrétnímu endingu (viz ENDING_BY_ACH).
 * Zbylých ~14 endingů z dat nepoznáš – ty zůstanou ručně v checklistu.
 */
import { existsSync, readdirSync, readFileSync, statSync, watchFile, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { APP_ID, findStatsRoot, steamRoots } from './steam';

const args = process.argv.slice(2);
const opt = (name: string) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
// Steam se hledá stejně jako u import-assets (Windows, Linux vč. Flatpak/Snap, macOS; viz scripts/steam.ts)
const steamDir = resolve(findStatsRoot(opt('steam')) ?? steamRoots(opt('steam'))[0] ?? opt('steam') ?? 'Steam');
const account = opt('account');
const outPath = resolve('public/progress.json');
const game = JSON.parse(readFileSync(resolve('src/data/game.json'), 'utf8'));

/** Achievement z Steamu → klíč endingu v game.json (shoda jména 1:1: ACH_END_* ↔ ending.key). */
const ENDING_BY_ACH: Record<string, string> = {
  ACH_END_TURNEDOVEREZICDOCS: 'turned-over-ezic-docs',
  ACH_END_KILLEDTARGET: 'killed-target',
  ACH_END_HELPEZICHOLDFIRE: 'help-ezic-hold-fire',
  ACH_END_ESCAPE: 'escape-all', // Snowier Pastures dá jen útěk se všemi žijícími členy rodiny (ending 18), ne částečný (16)
  ACH_END_IGNOREEZIC: 'ignore-ezic',
};

// ---- binární KeyValues (formát Steamu) ----
type KV = { [k: string]: KV | string | number | bigint };
function parseKV(buf: Buffer): KV {
  let pos = 0;
  const cstr = () => { const s = pos; while (pos < buf.length && buf[pos] !== 0) pos++; const r = buf.toString('utf8', s, pos); pos++; return r; };
  const obj = (): KV => {
    const o: KV = {};
    while (pos < buf.length) {
      const type = buf[pos++];
      if (type === 8) break;
      const name = cstr();
      switch (type) {
        case 0: o[name] = obj(); break;
        case 1: o[name] = cstr(); break;
        case 2: case 4: case 6: o[name] = type === 2 ? buf.readInt32LE(pos) : buf.readUInt32LE(pos); pos += 4; break;
        case 3: o[name] = buf.readFloatLE(pos); pos += 4; break;
        case 7: o[name] = buf.readBigUInt64LE(pos); pos += 8; break;
        case 10: o[name] = buf.readBigInt64LE(pos); pos += 8; break;
        default: throw new Error(`Neznámý typ KeyValues ${type} na pozici ${pos - 1}`);
      }
    }
    return o;
  };
  return obj();
}
const isObj = (v: unknown): v is KV => typeof v === 'object' && v !== null;

function findStatsFile(): string {
  const dir = join(steamDir, 'appcache', 'stats');
  if (!existsSync(dir)) throw new Error(`Nenalezeno ${dir}. Zadej Steam složku: npm run sync-progress -- --steam "D:\\Steam"`);
  const files = readdirSync(dir)
    .filter((f) => new RegExp(`^UserGameStats_(\\d+)_${APP_ID}\\.bin$`).test(f))
    .filter((f) => !account || f.includes(`_${account}_`))
    .map((f) => ({ f, t: statSync(join(dir, f)).mtimeMs }))
    .sort((a, b) => b.t - a.t);
  if (!files.length) throw new Error(`Ve ${dir} není UserGameStats_*_${APP_ID}.bin – spusť hru přes Steam aspoň jednou.`);
  return join(dir, files[0].f);
}

function sync() {
  const statsFile = findStatsFile();
  const schemaFile = join(steamDir, 'appcache', 'stats', `UserGameStatsSchema_${APP_ID}.bin`);
  const schema = parseKV(readFileSync(schemaFile)) as KV;
  const user = parseKV(readFileSync(statsFile)) as KV;
  if (args.includes('--dump')) console.log(JSON.stringify({ schema, user }, (_, v) => (typeof v === 'bigint' ? String(v) : v), 1));

  // stat s typem ACHIEVEMENTS ve schématu → jeho id a jména bitů
  const stats = (schema[APP_ID] as KV)?.stats as KV | undefined;
  // Schéma může mít víc bloků ACHIEVEMENTS (hra tu má prázdný "1" a skutečný "2") – vezmi ten s nejvíc bity.
  const size = (v: KV) => (isObj(v.bits) ? Object.keys(v.bits).length : 0);
  const entry = stats && Object.entries(stats)
    .filter(([, v]) => isObj(v) && v.type === 'ACHIEVEMENTS')
    .sort(([, a], [, b]) => size(b as KV) - size(a as KV))[0];
  if (!entry || !size(entry[1] as KV)) throw new Error('Ve schématu jsem nenašel blok ACHIEVEMENTS s achievementy.');
  const [statId, def] = entry as [string, KV];
  const bits = def.bits as KV;
  const names: Record<string, string> = {};
  const english: Record<string, string> = {};
  for (const [i, b] of Object.entries(bits)) {
    if (!isObj(b)) continue;
    names[i] = String(b.name);
    const disp = b.display as KV | undefined;
    english[i] = String(((disp?.name as KV | undefined)?.english) ?? '');
  }

  // odemčené bity: cache.<statId>.data (bitové pole) + AchievementTimes (čas odemčení)
  const cache = user.cache as KV;
  const stat = cache?.[statId] as KV | undefined;
  const mask = Number(stat?.data ?? 0);
  const times = (stat?.AchievementTimes ?? {}) as KV;

  const byOfficial = new Map<string, string>(game.achievements.map((a: { id: string; official?: string; name: string }) => [(a.official || a.name).toLowerCase(), a.id]));
  const achievements: Record<string, number> = {};
  const endings: Record<string, { via: string; at: number }> = {};
  const unmapped: string[] = [];
  for (const i of Object.keys(names)) {
    const unlocked = (mask >>> Number(i)) & 1 || i in times;
    if (!unlocked) continue;
    const at = Number(times[i] ?? 0);
    const id = byOfficial.get(english[i].toLowerCase());
    if (!id) { unmapped.push(names[i]); continue; }
    achievements[id] = at;
    const ek = ENDING_BY_ACH[names[i]];
    if (ek && game.endings.some((e: { key: string }) => e.key === ek)) endings[ek] = { via: names[i], at };
  }

  const out = {
    generatedAt: new Date().toISOString(),
    source: 'steam-appcache',
    achievements,
    endings,
    endingsNote: 'Jen endingy, které odpovídají achievementu. Ostatní hra nešifrovaně neukládá.',
  };
  writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n');
  console.log(`Achievementy: ${Object.keys(achievements).length}/${Object.keys(names).length} odemčeno, endingy potvrzené achievementem: ${Object.keys(endings).length}/${game.endings.length}.`);
  if (unmapped.length) console.warn(`Nespárováno se stránkou: ${unmapped.join(', ')}`);
  console.log(`Zapsáno ${outPath} (zdroj ${statsFile})`);
  return statsFile;
}

try {
  const f = sync();
  if (args.includes('--watch')) {
    console.log('Sleduju změny (Ctrl+C ukončí)…');
    watchFile(f, { interval: 2000 }, () => { try { sync(); } catch (e) { console.error(String(e)); } });
  }
} catch (e) {
  const msg = String((e as Error).message ?? e);
  // --quiet (predev): chybějící Steam data nejsou chyba, web prostě poběží bez postupu ze hry
  if (args.includes('--quiet')) { console.log(`Postup ze hry nenačten (${msg.split('\n')[0]})`); process.exit(0); }
  console.error(msg);
  process.exit(1);
}
