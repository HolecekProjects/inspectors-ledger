import game from './game.json';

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
export const dateLabel = (d: number) => {
  const x = dateOf(d);
  return `${x.getUTCDate()}. ${x.getUTCMonth() + 1}. ${x.getUTCFullYear()}`;
};
export const dateShort = (d: number) => {
  const x = dateOf(d);
  return `${x.getUTCDate()}. ${x.getUTCMonth() + 1}.`;
};

const docById = new Map(game.documents.map((x) => [x.id, x as Doc]));
export const getDoc = (id: string) => docById.get(id)!;
export const character = (id: string) => game.characters.find((c) => c.id === id);
export const cityCountry = (city: string) => game.countries.find((c) => c.cities.includes(city));

export type Achievement = Game['achievements'][number] & {
  official?: string; officialDesc?: string; officialCs?: string; officialDescCs?: string; tip?: string; endings?: number[];
};
/** Český název ze hry; anglický originál v závorce, pokud se liší. */
export const achName = (a: Achievement) => {
  const en = a.official || a.name;
  return a.officialCs && a.officialCs !== en ? `${a.officialCs} (${en})` : en;
};

export function dayInfo(d: number) {
  const day = game.days.find((x) => x.n === d)!;
  const rules = game.rules.filter((r) => active(r, d)).map((r) => ({ ...r, status: status(r, d) }));
  const rulesEnded = game.rules.filter((r) => r.to === d - 1);
  const tools = game.tools.filter((t) => active(t, d)).map((t) => ({ ...t, status: status(t, d) }));
  const docs = (game.documents as Doc[]).filter((x) => active(x, d)).map((x) => ({ ...x, status: status(x, d) }));
  const reqs = game.requirements.filter((r) => active(r, d));
  const reqDocs = docs.filter((x) => reqs.some((r) => r.doc === x.id));
  const matrix = game.entrants.map((who) => ({
    who,
    docs: reqDocs.map((x) => reqs.some((r) => r.who === who && r.doc === x.id)),
  }));
  const bans = game.bans.filter((b) => active(b, d)).map((b) => ({ ...b, status: status(b, d) }));
  const ezic = game.ezic.filter((e) => e.day === d);
  const tokens = game.tokens.filter((t) => t.day === d);
  const achievements = game.achievements.filter((a) => a.days.includes(d));
  const sealsOn = d >= game.meta.sealsFrom;
  const costs = game.economy.costs.filter((c) => active(c, d));
  const salary = [...game.economy.salary].reverse().find((s) => s.from <= d)!.amount;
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
export type DayInfo = ReturnType<typeof dayInfo>;
