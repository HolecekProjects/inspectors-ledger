// Hledání a filtry na přehledu dní (stav filtrů v sessionStorage).
const q = document.getElementById('q') as HTMLInputElement | null;
const tiles = [...document.querySelectorAll<HTMLElement>('#days > li')];
const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
const empty = document.getElementById('empty');
const count = document.getElementById('count');
const KEY = 'inspectors-ledger-filter';

function apply() {
  const term = (q?.value ?? '').trim().toLowerCase();
  const active = buttons.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.filter!);
  let shown = 0;
  for (const li of tiles) {
    const flags = (li.dataset.flags ?? '').split(' ');
    const ok = (!term || (li.dataset.text ?? '').includes(term)) && active.every((f) => flags.includes(f));
    li.hidden = !ok;
    if (ok) shown++;
  }
  if (empty) empty.hidden = shown > 0;
  if (count) count.textContent = term || active.length ? `${shown} / ${tiles.length}` : '';
  try { sessionStorage.setItem(KEY, JSON.stringify({ term, active })); } catch { /* ignore */ }
}

try {
  const s = JSON.parse(sessionStorage.getItem(KEY) || 'null') as { term: string; active: string[] } | null;
  if (s) {
    if (q) q.value = s.term;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(s.active.includes(b.dataset.filter!))));
  }
} catch { /* ignore */ }

q?.addEventListener('input', apply);
buttons.forEach((b) => b.addEventListener('click', () => {
  b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
  apply();
}));
apply();
