import game from './game.json';
import overlayEn from './game.en.json';

export const data = game;
export type Game = typeof game;
export type Doc = Game['documents'][number] & {
  seal?: string; overit?: boolean; to: number | null;
  photoBox?: { x: number; y: number; w: number; h: number };
  sealBox?: { x: number; y: number; r: number };
};

interface Ranged { from: number; to?: number | null }

export const DAY_COUNT = game.meta.dayCount;
export const days = Array.from({ length: DAY_COUNT }, (_, i) => i + 1);

export const active = (r: Ranged, d: number) => r.from <= d && (r.to == null || d <= r.to);

export type Status = 'new' | 'todayOnly' | 'lastDay' | null;
export function status(r: Ranged, d: number): Status {
  if (r.from === d && r.to === d) return 'todayOnly';
  if (r.from === d) return 'new';
  if (r.to === d) return 'lastDay';
  return null;
}

export function dateOf(d: number): Date {
  const s = new Date(game.meta.startDate + 'T12:00:00Z');
  s.setUTCDate(s.getUTCDate() + d - 1);
  return s;
}

export type Achievement = Game['achievements'][number] & {
  official?: string; officialDesc?: string; officialCs?: string; officialDescCs?: string; tip?: string; endings?: number[];
};

// ---- lokalizace dat: anglické texty vlastní prózy z game.en.json ({ "cesta": { cs, en } }) ----
export type Overlay = Record<string, { cs: string; en: string }>;
/** Rozloží cestu "days[4].events[0]" na klíče. */
export const pathKeys = (path: string) => path.replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean);
export function getAt(obj: unknown, path: string): unknown {
  return pathKeys(path).reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], obj);
}
function applyOverlay(src: Game, overlay: Overlay): Game {
  const out = structuredClone(src);
  for (const [path, { cs, en }] of Object.entries(overlay)) {
    const keys = pathKeys(path);
    const parent = keys.slice(0, -1).reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], out) as Record<string, unknown> | undefined;
    const last = keys[keys.length - 1];
    // překlad platí jen pro text, ze kterého vznikl (zastaralé překlady hlídá check-data)
    if (parent && parent[last] === cs) parent[last] = en;
  }
  return out;
}

function create(g: Game, lang: 'cs' | 'en') {
  const pad = (x: number) => String(x).padStart(2, '0');
  /** Datum jako ve hře: česky 23. 11. 1982, anglicky jako bulletin 11.23.1982. */
  const dateLabel = (d: number) => {
    const x = dateOf(d);
    return lang === 'en'
      ? `${pad(x.getUTCMonth() + 1)}.${pad(x.getUTCDate())}.${x.getUTCFullYear()}`
      : `${x.getUTCDate()}. ${x.getUTCMonth() + 1}. ${x.getUTCFullYear()}`;
  };
  const dateShort = (d: number) => {
    const x = dateOf(d);
    return lang === 'en' ? `${pad(x.getUTCMonth() + 1)}.${pad(x.getUTCDate())}` : `${x.getUTCDate()}. ${x.getUTCMonth() + 1}.`;
  };
  const docById = new Map(g.documents.map((x) => [x.id, x as Doc]));
  const getDoc = (id: string) => docById.get(id)!;
  const character = (id: string) => g.characters.find((c) => c.id === id);
  const cityCountry = (city: string) => g.countries.find((c) => c.cities.includes(city));
  /** Název achievementu ze hry: česky český název (anglický originál v závorce), anglicky originál. */
  const achName = (a: Achievement) => {
    const original = a.official || a.name;
    if (lang === 'en') return original;
    return a.officialCs && a.officialCs !== original ? `${a.officialCs} (${original})` : original;
  };

  function dayInfo(d: number) {
    const day = g.days.find((x) => x.n === d)!;
    const rules = g.rules.filter((r) => active(r, d)).map((r) => ({ ...r, status: status(r, d) }));
    const rulesEnded = g.rules.filter((r) => r.to === d - 1);
    const tools = g.tools.filter((t) => active(t, d)).map((t) => ({ ...t, status: status(t, d) }));
    const docs = (g.documents as Doc[]).filter((x) => active(x, d)).map((x) => ({ ...x, status: status(x, d) }));
    const reqs = g.requirements.filter((r) => active(r, d));
    const reqDocs = docs.filter((x) => reqs.some((r) => r.doc === x.id));
    const matrix = g.entrants.map((who) => ({
      who,
      docs: reqDocs.map((x) => reqs.some((r) => r.who === who && r.doc === x.id)),
    }));
    const bans = g.bans.filter((b) => active(b, d)).map((b) => ({ ...b, status: status(b, d) }));
    const ezic = g.ezic.filter((e) => e.day === d);
    const tokens = g.tokens.filter((t) => t.day === d);
    const achievements = g.achievements.filter((a) => a.days.includes(d));
    const sealsOn = d >= g.meta.sealsFrom;
    const costs = g.economy.costs.filter((c) => active(c, d));
    const salary = [...g.economy.salary].reverse().find((s) => s.from <= d)!.amount;
    const wanted = (day as { wanted?: number }).wanted ?? 0;
    const flags = {
      rule: rules.some((r) => r.status === 'new' || r.status === 'todayOnly'),
      doc: docs.some((x) => x.status === 'new' || x.status === 'todayOnly'),
      ezic: ezic.length > 0,
      token: tokens.length > 0,
      wanted: wanted > 0,
      ach: achievements.some((a) => a.missable),
    };
    return { n: d, date: dateLabel(d), day, rules, rulesEnded, tools, docs, reqDocs, matrix, bans, ezic, tokens, achievements, sealsOn, costs, salary, wanted, flags };
  }
  return { data: g, lang, days, DAY_COUNT, dateLabel, dateShort, getDoc, character, cityCountry, achName, dayInfo };
}

const MODELS = { cs: create(game, 'cs'), en: create(applyOverlay(game, overlayEn as Overlay), 'en') };
/** Data a pomocné funkce v daném jazyce: `const M = model(Astro.currentLocale)`. */
export const model = (locale?: string) => (locale === 'en' ? MODELS.en : MODELS.cs);
export type DayInfo = ReturnType<typeof MODELS.cs.dayInfo>;

// Zpětná kompatibilita (čeština)
export const { dateLabel, dateShort, getDoc, character, cityCountry, achName, dayInfo } = MODELS.cs;
