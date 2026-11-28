/**
 * Hledání Steamu a nainstalované hry – společné pro import-assets a sync-progress.
 * Pořadí: ručně zadaná složka (--steam), proměnná STEAM_DIR, pak výchozí místa podle systému:
 *   Windows: C:\Program Files (x86)\Steam, C:\Program Files\Steam
 *   Linux:   ~/.local/share/Steam, ~/.steam/steam, ~/.steam/root, Flatpak, Snap
 *   macOS:   ~/Library/Application Support/Steam
 * Další knihovny se načtou ze steamapps/libraryfolders.vdf.
 */
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const APP_ID = '239030';
export const GAME_FOLDER = 'PapersPlease';

function platformDefaults(): string[] {
  const h = homedir();
  if (process.platform === 'win32') return ['C:\\Program Files (x86)\\Steam', 'C:\\Program Files\\Steam'];
  if (process.platform === 'darwin') return [join(h, 'Library', 'Application Support', 'Steam')];
  return [
    join(h, '.local', 'share', 'Steam'),
    join(h, '.steam', 'steam'),
    join(h, '.steam', 'root'),
    join(h, '.var', 'app', 'com.valvesoftware.Steam', '.local', 'share', 'Steam'), // Flatpak
    join(h, 'snap', 'steam', 'common', '.local', 'share', 'Steam'), // Snap
  ];
}

/** Existující kořenové složky Steamu (bez duplicit přes symlinky). */
export function steamRoots(explicit?: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const c of [explicit, process.env.STEAM_DIR, ...platformDefaults()]) {
    if (!c || !existsSync(c)) continue;
    let real = c;
    try { real = realpathSync(c); } catch { /* ponech původní */ }
    if (seen.has(real)) continue;
    seen.add(real);
    out.push(c);
  }
  return out;
}

/** Knihovny Steamu: kořen + cesty z libraryfolders.vdf. */
export function steamLibraries(root: string): string[] {
  const libs = [root];
  const vdf = join(root, 'steamapps', 'libraryfolders.vdf');
  if (existsSync(vdf))
    for (const m of readFileSync(vdf, 'utf8').matchAll(/"path"\s+"([^"]+)"/g)) libs.push(m[1].replace(/\\\\/g, '\\'));
  return libs;
}

/** Archiv s grafikou a lokalizací hry: <knihovna>/steamapps/common/PapersPlease/PapersPlease_Data/StreamingAssets/loc/<jazyk>.zip */
export function findGameZip(lang: string, explicit?: string): string | undefined {
  for (const root of steamRoots(explicit))
    for (const lib of steamLibraries(root)) {
      const z = join(lib, 'steamapps', 'common', GAME_FOLDER, `${GAME_FOLDER}_Data`, 'StreamingAssets', 'loc', `${lang}.zip`);
      if (existsSync(z)) return z;
    }
  return undefined;
}

/** Kořen Steamu, který má statistiky hry (appcache/stats/UserGameStatsSchema_239030.bin). */
export function findStatsRoot(explicit?: string): string | undefined {
  return steamRoots(explicit).find((r) => existsSync(join(r, 'appcache', 'stats', `UserGameStatsSchema_${APP_ID}.bin`)));
}
