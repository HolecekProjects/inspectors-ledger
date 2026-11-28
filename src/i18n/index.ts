import cs from './cs.json';
import en from './en.json';

/** Jazyky webu: čeština na `/`, angličtina na `/en/` (jako hra – názvy a texty z její vlastní lokalizace). */
export type Lang = 'cs' | 'en';
export const LANGS: Lang[] = ['cs', 'en'];
const DICTS: Record<Lang, typeof cs> = { cs, en: en as typeof cs };
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

type Dict = Record<string, unknown>;

/** Cesty stránek v jednotlivých jazycích. */
const ROUTES = {
  cs: { home: '/', day: '/den/{n}/', endings: '/endingy/', achievements: '/achievementy/', reference: '/reference/' },
  en: { home: '/en/', day: '/en/day/{n}/', endings: '/en/endings/', achievements: '/en/achievements/', reference: '/en/reference/' },
} as const;
export type Route = keyof (typeof ROUTES)['cs'];

export const langOf = (locale?: string): Lang => (locale === 'en' ? 'en' : 'cs');

/** Texty, názvy a odkazy pro daný jazyk: `const { t, n, url } = i18n(Astro.currentLocale)`. */
export function i18n(locale?: string) {
  const lang = langOf(locale);
  const d = DICTS[lang];
  /** Najde text podle cesty "ui.day.title" a dosadí {proměnné}. Chybějící klíč vrátí klíč samotný. */
  const t = (path: string, vars: Record<string, string | number> = {}): string => {
    const value = path.split('.').reduce<unknown>((o, k) => (o as Dict | undefined)?.[k], d);
    if (typeof value !== 'string') return path;
    return value.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
  };
  /** Název entity, např. n('docs', 'passport'). */
  const n = (group: keyof typeof cs.names, id: string): string =>
    (d.names[group] as Record<string, string> | undefined)?.[id] ?? (cs.names[group] as Record<string, string>)[id] ?? id;
  /** Odkaz na stránku v tomto jazyce, např. url('day', 5). */
  const url = (route: Route, num?: number) => BASE + ROUTES[lang][route].replace('{n}', String(num ?? ''));
  return { lang, t, n, url };
}

/** Stejná stránka v jiném jazyce (pro přepínač jazyka a hreflang). */
export function counterpart(pathname: string, to: Lang): string {
  let p = BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname;
  if (!p.endsWith('/')) p += '/';
  for (const from of LANGS)
    for (const [route, pattern] of Object.entries(ROUTES[from]) as [Route, string][]) {
      const m = p.match(new RegExp('^' + pattern.replace('{n}', '(\\d+)') + '$'));
      if (m) return BASE + ROUTES[to][route].replace('{n}', m[1] ?? '');
    }
  return BASE + ROUTES[to].home;
}

// Zpětná kompatibilita (čeština)
const czech = i18n('cs');
export const t = czech.t;
export const n = czech.n;
export const dict = cs;
export const ui = cs.ui;
export const names = cs.names;
