/**
 * Google Analytics: visits, how long each section is on screen, and presses on the contact buttons.
 * Never send what people type or pick in the contact form. docs/analytics.md lists every event.
 */
import { asksFirst } from '../data/europe';
import { site } from '../data/site';

type Details = Record<string, string | number>;
declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const id = site.analyticsId;
// test copies and local builds are never counted
const possible = !!id && location.hostname === new URL(site.url).hostname;
const optedOut = (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
const KEY = 'count-visits';
let on = false;

const saved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const save = (v: 'yes' | 'no') => {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* private window: we ask again next time */
  }
};
const isOff = (v: boolean) => ((window as unknown as Record<string, boolean>)[`ga-disable-${id}`] = v);

// Google reads the arguments object itself, so this can't take ...rest
function gtag(..._: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  (window.dataLayer ??= []).push(arguments);
}

/** Send one event. Does nothing when this visit isn't being counted. */
export function count(name: string, details: Details = {}) {
  if (on) gtag('event', name, details);
}

const clean = (s?: string | null) => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, 100);
const heading = (e?: Element | null) => clean(e?.querySelector('h1, h2')?.textContent);

/** The name of the part of the page an element sits in: its heading, or what it is. */
function partOf(e: Element) {
  if (e.closest('.nav')) return 'Header';
  if (e.closest('#menu')) return 'Phone menu';
  if (e.closest('.ft')) return 'Footer';
  if (e.closest('#ask')) return 'Contact form';
  return heading(e.closest('.beat')) || heading(e.closest('section, header')) || 'Page';
}

/** The part in the middle of the screen now. The home page's building shows one scene at a time. */
function partOnScreen() {
  const middle = innerHeight / 2;
  const holds = (e: Element) => {
    const r = e.getBoundingClientRect();
    return r.top <= middle && r.bottom > middle;
  };
  const block = [...document.querySelectorAll('main section, main > header, main > .cg2, .end, .ft')].find(
    holds,
  );
  if (!block) return '';
  if (block.matches('.ft')) return 'Footer';
  if (block.matches('.cg2')) return 'Contact form';
  const scenes = [...block.querySelectorAll<HTMLElement>('.beat')].filter((b) => {
    const s = getComputedStyle(b);
    return s.visibility !== 'hidden' && +s.opacity > 0.5;
  });
  return heading(scenes.length > 1 ? scenes.find(holds) : scenes[0]) || heading(block);
}

function timeSections() {
  let part = '',
    seconds = 0,
    active = Date.now();
  const send = () => {
    if (part && seconds >= 2) count('section_time', { section: part, seconds });
    seconds = 0;
  };
  for (const e of ['scroll', 'pointermove', 'pointerdown', 'keydown'])
    addEventListener(e, () => (active = Date.now()), { passive: true });
  setInterval(() => {
    // a tab left open is not someone reading
    if (document.hidden || Date.now() - active > 60_000) return;
    const now = partOnScreen();
    if (now !== part) {
      send();
      part = now;
    }
    seconds++;
  }, 1000);
  document.addEventListener('visibilitychange', () => document.hidden && send());
  addEventListener('pagehide', send);
}

function countPresses() {
  addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element).closest?.('a');
      if (!a) return;
      const email = a.protocol === 'mailto:';
      const contact = a.origin === location.origin && a.pathname === '/contact/';
      if (!email && !contact && !a.matches('.btn')) return;
      const details = { button: clean(a.textContent), section: partOf(a) };
      if (email || contact) count('contact_click', { ...details, method: email ? 'email' : 'form' });
      else count('button_click', details);
    },
    { capture: true },
  );
}

let started = false;
function start() {
  isOff(false);
  on = true;
  if (started) return;
  started = true;
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('js', new Date());
  gtag('config', id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: 365 * 24 * 60 * 60,
    transport_type: 'beacon',
  });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(s);
  timeSections();
  countPresses();
}
function stop() {
  on = false;
  isOff(true);
  for (const c of document.cookie.split('; ')) {
    const name = c.split('=')[0];
    if (!name.startsWith('_ga')) continue;
    for (const domain of ['', `; domain=.${location.hostname}`])
      document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

const bar = document.querySelector<HTMLElement>('.askc');
const choice = document.querySelector<HTMLElement>('.choice');
function choose(v: 'yes' | 'no') {
  save(v);
  if (v === 'yes') start();
  else stop();
  if (bar) bar.hidden = true;
  tell();
}
/** The switch on the Privacy page. */
function tell() {
  if (!choice) return;
  choice.hidden = false;
  choice.querySelector('p')!.textContent = on
    ? 'Your visits are being counted.'
    : 'Your visits are not being counted.';
  const b = choice.querySelector('button')!;
  b.textContent = on ? 'Stop counting my visits' : 'Count my visits';
  b.onclick = () => choose(on ? 'no' : 'yes');
}

async function country() {
  try {
    const r = await fetch('/cdn-cgi/trace', { signal: AbortSignal.timeout(4000) });
    return (await r.text()).match(/^loc=(\w+)$/m)?.[1];
  } catch {
    return undefined;
  }
}

async function begin() {
  if (!possible) return;
  const was = saved();
  if (was === 'yes') start();
  else if (was !== 'no' && !optedOut) {
    if (!asksFirst(await country())) start();
    else if (bar) {
      bar.hidden = false;
      bar
        .querySelectorAll<HTMLButtonElement>('button')
        .forEach((b) => (b.onclick = () => choose(b.value === 'yes' ? 'yes' : 'no')));
    }
  }
  tell();
}
// not awaited: the contact form uses this file and must not wait for the country check
void begin();
