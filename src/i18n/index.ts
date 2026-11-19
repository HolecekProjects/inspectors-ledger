import cs from './cs.json';

export const dict = cs;
export const ui = cs.ui;
export const names = cs.names;

type Dict = Record<string, unknown>;

/** Najde text podle cesty "ui.day.title" a dosadí {proměnné}. Chybějící klíč vrátí klíč samotný. */
export function t(path: string, vars: Record<string, string | number> = {}): string {
  const value = path.split('.').reduce<unknown>((o, k) => (o as Dict | undefined)?.[k], cs);
  if (typeof value !== 'string') return path;
  return value.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}

/** Název entity, např. n('docs', 'passport'). */
export function n(group: keyof typeof cs.names, id: string): string {
  return (cs.names[group] as Record<string, string>)[id] ?? id;
}
