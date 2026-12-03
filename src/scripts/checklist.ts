// Checklist úkolů/tokenů + počítadlo EZIC. Stav: localStorage['inspectors-ledger-checklist'] = { id: true }.
const KEY = 'inspectors-ledger-checklist';

// Převod postupu ze starého klíče (do 1.5.1 se projekt jmenoval papers-please).
try {
  const old = localStorage.getItem('pp-checklist');
  if (old !== null) {
    if (localStorage.getItem(KEY) === null) localStorage.setItem(KEY, old);
    localStorage.removeItem('pp-checklist');
  }
} catch { /* soukromý režim */ }

type State = Record<string, boolean>;

function load(): State {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') as State; } catch { return {}; }
}
function save(s: State) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* soukromý režim */ }
}

// Postup načtený ze hry (npm run sync-progress → public/progress.json). Do localStorage se NEukládá,
// jen se přičítá k ručním odškrtnutím; když soubor chybí, web funguje jako dřív.
interface Game { generatedAt?: string; achievements: Record<string, number>; endings: Record<string, { via: string; at: number }> }
let game: Game | null = null;
const BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
async function loadGame() {
  try {
    const r = await fetch(`${BASE}/progress.json`, { cache: 'no-store' });
    if (!r.ok) return;
    const j = (await r.json()) as Game;
    if (j && typeof j.achievements === 'object' && typeof j.endings === 'object') { game = j; render(); }
  } catch { /* offline nebo soubor neexistuje */ }
}
// id endingu v checklistu je "end-<key>"; achievementy mají vlastní id ("ach-…").
const fromGame = (id: string) => (id.startsWith('end-') ? !!game?.endings[id.slice(4)] : !!game?.achievements[id]);
const done = (s: State, id: string) => !!s[id] || fromGame(id);

// Počítané EZIC úkoly jsou v atributu data-ezic-ids na počítadle.
function ezicCount(s: State): number {
  const ids = (document.querySelector<HTMLElement>('[data-ezic-ids]')?.dataset.ezicIds ?? '').split(',').filter(Boolean);
  return ids.filter((id) => done(s, id)).length;
}

function renderGame() {
  document.querySelectorAll<HTMLInputElement>('input[data-ck]').forEach((el) => {
    const g = fromGame(el.dataset.ck!);
    el.disabled = g;
    el.closest('.check')?.classList.toggle('from-game', g);
    el.closest('.ending')?.classList.toggle('is-done', el.checked || g); // karta achievementu/endingu = splněno (razítko)
    const label = el.nextElementSibling as HTMLElement | null;
    const badge = label?.querySelector<HTMLElement>('[data-game-badge]');
    if (badge) badge.hidden = !g;
  });
  const s = load();
  document.querySelectorAll<HTMLElement>('[data-ending-key]').forEach((li) => {
    const id = `end-${li.dataset.endingKey}`;
    li.classList.toggle('from-game', fromGame(id));
    li.classList.toggle('is-done', done(s, id));
  });
  // Přehledová mřížka: stav dlaždice (stav se nesmí poznat jen barvou → značka ✓/✓✓ + aria-label).
  document.querySelectorAll<HTMLElement>('[data-end-tile]').forEach((a) => {
    const id = `end-${a.dataset.endTile}`;
    const g = fromGame(id), m = !g && !!s[id];
    a.classList.toggle('is-game', g);
    a.classList.toggle('is-manual', m);
    const mark = a.querySelector<HTMLElement>('.mark');
    if (mark) mark.textContent = g ? '✓✓' : m ? '✓' : '';
    const st = g ? a.dataset.stGame : m ? a.dataset.stManual : a.dataset.stNone;
    a.setAttribute('aria-label', `${a.dataset.n}. ${a.dataset.title} – ${st}`);
    a.title = `${a.dataset.title} – ${st}`;
  });
  document.querySelectorAll<HTMLElement>('[data-game-status]').forEach((p) => {
    p.hidden = !game;
    if (!game) return;
    const date = game.generatedAt ? new Date(game.generatedAt).toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'cs-CZ') : '';
    p.textContent = (p.dataset.tpl ?? '')
      .replace('{n}', String(Object.keys(p.dataset.kind === 'endings' ? game.endings : game.achievements).length))
      .replace('{date}', date);
  });
}

function render() {
  const s = load();
  document.querySelectorAll<HTMLInputElement>('input[data-ck]').forEach((el) => { el.checked = done(s, el.dataset.ck!); });
  renderGame();
  const c = ezicCount(s);
  document.querySelectorAll<HTMLElement>('[data-ezic-meter]').forEach((m) => {
    m.querySelector('[data-ezic-count]')!.textContent = String(c);
    m.querySelectorAll('.dots span').forEach((d, i) => d.classList.toggle('on', i < c));
    const live = m.querySelector('[data-ezic-live]');
    if (live) live.textContent = `EZIC ${c}/${m.dataset.max}`;
  });
  document.querySelectorAll<HTMLElement>('[data-progress]').forEach((m) => {
    const ids = (m.dataset.ids ?? '').split(',').filter(Boolean);
    const n = ids.filter((id) => done(s, id)).length;
    m.querySelector('[data-progress-count]')!.textContent = String(n);
    const bar = m.querySelector<HTMLProgressElement>('[data-progress-bar]');
    if (bar) bar.value = n;
  });
  document.querySelectorAll<HTMLElement>('[data-ezic-outcome]').forEach((p) => {
    p.hidden = !(c >= Number(p.dataset.min) && c <= Number(p.dataset.max));
  });
}

function init() {
  if ((window as unknown as { __ppck?: boolean }).__ppck) return;
  (window as unknown as { __ppck?: boolean }).__ppck = true;
  document.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    if (!el.matches?.('input[data-ck]')) return;
    const s = load();
    if (el.checked) s[el.dataset.ck!] = true; else delete s[el.dataset.ck!];
    save(s);
    render();
  });
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-ck-reset]');
    if (!b) return;
    if (confirm(b.dataset.confirm || 'Reset?')) { save({}); render(); }
  });
  addEventListener('storage', (e) => { if (e.key === KEY) render(); });
  render();
  void loadGame();
}
init();
