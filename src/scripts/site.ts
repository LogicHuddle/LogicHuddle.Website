// Theme switch
const root = document.documentElement;
const toggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const label = () => {
  if (!toggle) return;
  const dark = root.getAttribute('data-theme') === 'dark';
  toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
};
label();
toggle?.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try { localStorage.setItem('lh-theme', next); } catch { /* storage unavailable */ }
  label();
});

// Mobile and tablet menu
const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const menu = document.getElementById('menu');
const setMenu = (open: boolean) => {
  if (!menuBtn || !menu) return;
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
menuBtn?.addEventListener('click', () => setMenu(!menu?.classList.contains('open')));
document.querySelectorAll('[data-menu-link]').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Where-to-start picker
type Cap = { n: string; name: string; text: string; layer: string };
type Team = { team: string; first: string; caps: Cap[] };
const dataEl = document.getElementById('teams-data');
const out = document.querySelector<HTMLElement>('[data-picker-out]');
const pills = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-team]'));
if (dataEl && out && pills.length) {
  const teams: Team[] = JSON.parse(dataEl.textContent || '[]');
  const cards = out.querySelector<HTMLElement>('[data-cards]')!;
  const name = out.querySelector<HTMLElement>('[data-team-name]')!;
  const first = out.querySelector<HTMLElement>('[data-first]')!;
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const select = (i: number, focus = false) => {
    const t = teams[i];
    pills.forEach((p, j) => { p.setAttribute('aria-checked', String(i === j)); p.tabIndex = i === j ? 0 : -1; });
    if (focus) pills[i].focus();
    cards.innerHTML = t.caps.map((c, k) => `<li class="res__card" style="--i:${k}"><div class="top m"><span>${esc(c.n)}</span><span>${esc(c.layer)}</span></div><h4>${esc(c.name)}</h4><p>${esc(c.text)}</p></li>`).join('');
    name.textContent = t.team;
    first.textContent = t.first;
    out.classList.remove('is-in');
    void out.offsetWidth; // restart the entrance animation
    out.classList.add('is-in');
  };
  pills.forEach((p, i) => {
    p.addEventListener('click', () => select(i));
    p.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); select((i + 1) % pills.length, true); }
      if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); select((i - 1 + pills.length) % pills.length, true); }
    });
  });
}
