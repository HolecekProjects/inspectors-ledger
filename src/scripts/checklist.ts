// Checklist úkolů/tokenů + počítadlo EZIC. Stav: localStorage['pp-checklist'] = { id: true }.
const KEY = 'pp-checklist';
type State = Record<string, boolean>;

function load(): State {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') as State; } catch { return {}; }
}
function save(s: State) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* soukromý režim */ }
}

// Počítané EZIC úkoly jsou v atributu data-ezic-ids na počítadle.
function ezicCount(s: State): number {
  const ids = (document.querySelector<HTMLElement>('[data-ezic-ids]')?.dataset.ezicIds ?? '').split(',').filter(Boolean);
  return ids.filter((id) => s[id]).length;
}

function render() {
  const s = load();
  document.querySelectorAll<HTMLInputElement>('input[data-ck]').forEach((el) => { el.checked = !!s[el.dataset.ck!]; });
  const c = ezicCount(s);
  document.querySelectorAll<HTMLElement>('[data-ezic-meter]').forEach((m) => {
    m.querySelector('[data-ezic-count]')!.textContent = String(c);
    m.querySelectorAll('.dots span').forEach((d, i) => d.classList.toggle('on', i < c));
    const live = m.querySelector('[data-ezic-live]');
    if (live) live.textContent = `EZIC ${c}/${m.dataset.max}`;
  });
  document.querySelectorAll<HTMLElement>('[data-progress]').forEach((m) => {
    const ids = (m.dataset.ids ?? '').split(',').filter(Boolean);
    const done = ids.filter((id) => s[id]).length;
    m.querySelector('[data-progress-count]')!.textContent = String(done);
    const bar = m.querySelector<HTMLProgressElement>('[data-progress-bar]');
    if (bar) bar.value = done;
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
}
init();
