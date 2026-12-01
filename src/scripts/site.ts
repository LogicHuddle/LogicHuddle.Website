// Theme switch
const root = document.documentElement;
const toggles = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]'));
const label = () => {
  const dark = root.getAttribute('data-theme') === 'dark';
  toggles.forEach((t) => t.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme'));
};
label();
toggles.forEach((t) =>
  t.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('lh-theme', next); } catch { /* storage unavailable */ }
    label();
  }),
);

// Desktop Problems panel: opens on hover, click and keyboard focus; closes on Escape and outside click
const pm = document.querySelector<HTMLElement>('[data-problems]');
const pmBtn = pm?.querySelector<HTMLButtonElement>('[data-problems-btn]');
if (pm && pmBtn) {
  let pinned = false; // opened by click, so hover-out should not close it
  let leaveTimer = 0;
  const setPanel = (open: boolean) => {
    pm.classList.toggle('open', open);
    pmBtn.setAttribute('aria-expanded', String(open));
    if (!open) pinned = false;
  };
  const canHover = window.matchMedia('(hover: hover)');
  pm.addEventListener('mouseenter', () => {
    if (!canHover.matches) return;
    window.clearTimeout(leaveTimer);
    setPanel(true);
  });
  pm.addEventListener('mouseleave', () => {
    if (!canHover.matches || pinned) return;
    leaveTimer = window.setTimeout(() => setPanel(false), 120);
  });
  pmBtn.addEventListener('click', () => {
    if (pm.classList.contains('open') && pinned) setPanel(false);
    else { setPanel(true); pinned = true; }
  });
  pm.addEventListener('focusin', (e) => {
    // Keyboard focus only. A mouse click also focuses the button but is handled by the click handler.
    if ((e.target as HTMLElement).matches(':focus-visible')) setPanel(true);
  });
  pm.addEventListener('focusout', (e) => {
    const next = e.relatedTarget as Node | null;
    if (next && pm.contains(next)) return;
    if (!pinned) setPanel(false);
  });
  document.addEventListener('click', (e) => { if (!pm.contains(e.target as Node)) setPanel(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !pm.classList.contains('open')) return;
    const inside = pm.contains(document.activeElement);
    setPanel(false);
    if (inside) pmBtn.focus();
  });
}

// Phone and tablet full-screen menu
const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const menu = document.querySelector<HTMLElement>('[data-menu]');
if (menuBtn && menu) {
  const focusables = () =>
    Array.from(menu.querySelectorAll<HTMLElement>('a[href], button')).filter((el) => el.offsetParent !== null);
  const setMenu = (open: boolean) => {
    if (menu.classList.contains('open') === open) return;
    menu.classList.toggle('open', open);
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) menu.querySelector<HTMLElement>('[data-menu-close]')?.focus();
    else menuBtn.focus();
  };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.querySelector('[data-menu-close]')?.addEventListener('click', () => setMenu(false));
  menu.querySelectorAll('[data-menu-link]').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  menu.querySelectorAll<HTMLButtonElement>('[data-sub-toggle]').forEach((b) =>
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open));
      document.getElementById(b.getAttribute('aria-controls') || '')?.toggleAttribute('hidden', !open);
    }),
  );
  document.addEventListener('keydown', (e) => {
    if (!menu.classList.contains('open')) return;
    if (e.key === 'Escape') { setMenu(false); return; }
    if (e.key !== 'Tab') return;
    const f = focusables();
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  // Leaving the phone/tablet layout while the menu is open would strand the scroll lock.
  window.matchMedia('(min-width: 1101px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
}

// Contact form: no server. Submit opens a mailto with the fields filled in.
document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach((form) => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    const select = form.elements.namedItem('problem') as HTMLSelectElement | null;
    const problem = select && select.value ? select.options[select.selectedIndex].text : '';
    const body = [
      `Name: ${get('name')}`,
      `Work email: ${get('email')}`,
      `Company: ${get('company')}`,
      `The problem: ${problem}`,
      '',
      get('message'),
    ].join('\n');
    const to = form.dataset.email || 'hello@logichuddle.com';
    const subject = 'One-week prototype';
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
});

// Bengaluru clock, HH:mm:ss, every second
const clocks = document.querySelectorAll<HTMLElement>('[data-clock]');
if (clocks.length) {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  });
  const tick = () => {
    const t = fmt.format(new Date());
    clocks.forEach((c) => { c.textContent = t; });
  };
  tick();
  window.setInterval(tick, 1000);
}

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
