// Navigace mezi dny klávesami ← → a tlačítko tisku.
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const tgt = e.target as HTMLElement;
  if (tgt.closest('input, textarea, select, [contenteditable="true"]')) return;
  const sel = e.key === 'ArrowLeft' ? '[data-nav-prev]' : e.key === 'ArrowRight' ? '[data-nav-next]' : null;
  if (!sel) return;
  const a = document.querySelector<HTMLAnchorElement>(sel);
  if (a) { e.preventDefault(); location.href = a.href; }
});
document.querySelector('[data-print]')?.addEventListener('click', () => print());
