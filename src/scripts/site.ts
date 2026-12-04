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
  pm.querySelectorAll<HTMLButtonElement>('.pm__more').forEach((btn) => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      const rest = document.getElementById(btn.getAttribute('aria-controls') || '');
      if (rest) rest.hidden = !open;
    });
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

// Homepage scenes: play once for 12 seconds, then rest. Narrow layouts and
// reduced motion start at rest. Replay can play again, except under reduced motion.
const MOTION_MS = 12000;
const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
const narrowMq = window.matchMedia('(max-width: 1100px)');
let motionTimer = 0;
let motionFrame = 0;

const restMotion = () => {
  window.clearTimeout(motionTimer);
  window.cancelAnimationFrame(motionFrame);
  root.setAttribute('data-motion', 'rest');
};

const playMotion = () => {
  window.clearTimeout(motionTimer);
  window.cancelAnimationFrame(motionFrame);
  root.setAttribute('data-motion', 'rest');
  motionFrame = window.requestAnimationFrame(() => {
    root.setAttribute('data-motion', 'play');
    motionTimer = window.setTimeout(() => root.setAttribute('data-motion', 'rest'), MOTION_MS);
  });
};

if (reduceMq.matches || narrowMq.matches) restMotion();
else if (root.getAttribute('data-motion') === 'play') {
  const started = Number(root.dataset.motionAt || Date.now());
  const left = Math.max(0, MOTION_MS - (Date.now() - started));
  motionTimer = window.setTimeout(() => root.setAttribute('data-motion', 'rest'), left);
} else playMotion();

reduceMq.addEventListener('change', () => { if (reduceMq.matches) restMotion(); });
narrowMq.addEventListener('change', () => { if (narrowMq.matches) restMotion(); });
document.querySelectorAll<HTMLButtonElement>('[data-replay]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (reduceMq.matches) { restMotion(); return; }
    playMotion();
  });
});

// Contact form: no server. Invalid fields keep an error until they are valid.
// A valid submit keeps the values, shows the draft, and opens the mailto.
document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach((form) => {
  form.noValidate = true;
  const fields = Array.from(
    form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea'),
  );
  const problemSelect = form.elements.namedItem('problem');
  if (problemSelect instanceof HTMLSelectElement) {
    const wanted = new URLSearchParams(window.location.search).get('problem');
    if (wanted && Array.from(problemSelect.options).some((option) => option.value === wanted)) {
      problemSelect.value = wanted;
    }
  }

  const messageFor = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
    const value = el.value.trim();
    if (el.name === 'name') return value ? '' : 'Enter your name.';
    if (el.name === 'email') {
      if (!value) return 'Enter your work email.';
      return el.validity.valid ? '' : 'Enter a valid work email.';
    }
    if (el.name === 'problem') return value ? '' : 'Pick a problem.';
    return '';
  };

  const renderError = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
    const slot = form.querySelector<HTMLElement>(`[data-error-for="${el.name}"]`);
    const msg = messageFor(el);
    if (slot) {
      const hide = !msg;
      if (slot.textContent !== msg) slot.textContent = msg;
      if (slot.hidden !== hide) slot.hidden = hide;
    }
    if (msg) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
  };

  let submitted = false;
  const refresh = () => { if (submitted) fields.forEach(renderError); };
  fields.forEach((el) => {
    el.addEventListener('input', refresh);
    el.addEventListener('change', refresh);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submitted = true;
    fields.forEach(renderError);
    const firstBad = fields.find((el) => messageFor(el));
    if (firstBad) { firstBad.focus(); return; }

    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? '').trim();
    const select = form.elements.namedItem('problem');
    const problem = select instanceof HTMLSelectElement && select.selectedIndex >= 0
      ? select.options[select.selectedIndex].text
      : '';
    const body = [
      `Name: ${get('name')}`,
      `Work email: ${get('email')}`,
      `Company: ${get('company')}`,
      `The problem: ${problem}`,
      '',
      get('message'),
    ].join('\n');
    const to = form.dataset.email || 'hello@logichuddle.com';
    const href = `mailto:${to}?subject=${encodeURIComponent('Two-week start')}&body=${encodeURIComponent(body)}`;
    const draft = form.querySelector<HTMLElement>('[data-draft]');
    const draftText = form.querySelector<HTMLElement>('[data-draft-text]');
    const draftLink = form.querySelector<HTMLAnchorElement>('[data-draft-link]');
    if (draftText) draftText.textContent = body;
    if (draftLink) draftLink.href = href;
    if (draft) draft.hidden = false;
    window.location.href = href;
  });
});

// Offer strips. Desktop keeps exactly one open. Narrow and touch keep every strip open.
// Listeners attach even when the page loads narrow, so widening later still tracks the pointer.
const offerRow = document.querySelector<HTMLElement>('.of__row');
const wideOffers = window.matchMedia('(hover: hover) and (min-width: 800px)');
if (offerRow) {
  const cards = Array.from(offerRow.querySelectorAll<HTMLElement>('.of__ac'));
  const buttonOf = (card: HTMLElement) => card.querySelector<HTMLButtonElement>('button.of__vl');
  const linkOf = (card: HTMLElement) => card.querySelector<HTMLAnchorElement>('a.of__talk');
  const setOpen = (card: HTMLElement) => {
    cards.forEach((c) => {
      const on = c === card;
      c.toggleAttribute('data-open', on);
      buttonOf(c)?.setAttribute('aria-expanded', String(on));
      const link = linkOf(c);
      if (link) link.hidden = !on;
    });
  };
  const showAll = () => {
    cards.forEach((c) => {
      c.removeAttribute('data-open');
      buttonOf(c)?.setAttribute('aria-expanded', 'false');
      const link = linkOf(c);
      if (link) link.hidden = false;
    });
  };
  const applyOffers = () => {
    if (!cards.length) return;
    if (wideOffers.matches) setOpen(cards.find((c) => c.hasAttribute('data-open')) ?? cards[0]);
    else showAll();
  };
  const focusTalk = (card: HTMLElement) => {
    linkOf(card)?.focus();
  };
  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      if (!wideOffers.matches) return;
      const ownButtonFocused = document.activeElement === buttonOf(card);
      setOpen(card);
      if (ownButtonFocused) focusTalk(card);
    });
    buttonOf(card)?.addEventListener('click', () => {
      if (!wideOffers.matches) return;
      setOpen(card);
      focusTalk(card);
    });
  });
  wideOffers.addEventListener('change', applyOffers);
  applyOffers();
}

// Homepage only: lightly mark the nav item for the section under the reading line.
// Never set aria-current here — those links go to other pages, not the current URL.
const here = window.location.pathname.replace(/\/+$/, '') || '/';
if (here === '/') {
  const nav = document.querySelector('nav.links');
  const homeEl = nav?.querySelector<HTMLElement>('a[href="/"]') ?? null;
  const targets = [
    { id: 'problems', el: nav?.querySelector<HTMLElement>('[data-problems-btn]') ?? null },
    { id: 'services', el: nav?.querySelector<HTMLElement>('a[href="/services"]') ?? null },
    { id: 'how', el: nav?.querySelector<HTMLElement>('a[href="/how-we-work"]') ?? null },
  ].flatMap((t) => {
    const section = document.getElementById(t.id);
    return t.el && section ? [{ id: t.id, el: t.el, section }] : [];
  });
  if (targets.length) {
    const mark = (id: string | null) => {
      for (const t of targets) t.el.classList.toggle('on', t.id === id);
      // Home keeps the underline only while you're still above the first section.
      homeEl?.classList.toggle('on', id === null);
    };
    const pick = () => {
      const line = window.innerHeight * 0.35;
      if (targets[0].section.getBoundingClientRect().top > line) {
        mark(null);
        return;
      }
      let current: string | null = null;
      for (const t of targets) {
        if (t.section.getBoundingClientRect().top <= line) current = t.id;
      }
      mark(current);
    };
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => { pick(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', pick);
    pick();
  }
}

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
