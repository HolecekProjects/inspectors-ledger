import { existsSync } from 'node:fs';
import { join } from 'node:path';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/**
 * Herní grafika v daném jazyce: public/game/<jazyk>/<rel> (naplní `npm run import-assets` z tvé hry).
 * Když jazyková verze chybí, použije se česká; když chybí obě, vrátí undefined (web pak kreslí vlastní SVG).
 */
export function gameAsset(lang: string, rel: string): string | undefined {
  for (const l of lang === 'cs' ? ['cs'] : [lang, 'cs'])
    if (existsSync(join(process.cwd(), 'public', 'game', l, rel))) return `${BASE}/game/${l}/${rel}`;
  return undefined;
}
