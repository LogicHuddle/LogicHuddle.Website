// Every page: the clock in the footer, the problems panel and the phone menu.
import { LH } from './motion.js';
const { $, $$ } = LH;
// the clock in the footer: Bengaluru, every second, only while it is in view
const clk = $('.clk');
if (clk) {
  const f = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }),
    t = () => (clk.textContent = f.format(new Date()));
  let id = 0;
  t();
  new IntersectionObserver(([e]) => {
    clearInterval(id);
    if (e.isIntersecting) {
      t();
      id = setInterval(t, 1000);
    }
  }).observe(clk);
}
// the five problems, under What we solve: hover, press or keyboard; Escape or a press elsewhere closes it
const pm = $('.pm'),
  pb = $('.pm-b');
if (pm) {
  const lk = pb.previousElementSibling,
    zone = [lk, pb, pm];
  let pin = false,
    tm = 0;
  const set = (o) => {
      clearTimeout(tm);
      pm.classList.toggle('open', o);
      pb.setAttribute('aria-expanded', o);
      if (!o) pin = false;
    },
    inn = (n) => zone.some((z) => z.contains(n));
  if (matchMedia('(hover: hover)').matches)
    zone.forEach((z) => {
      z.addEventListener('mouseenter', () => set(true));
      z.addEventListener('mouseleave', () => {
        if (!pin) tm = setTimeout(() => set(false), 140);
      });
    });
  pb.onclick = () => {
    const o = !(pm.classList.contains('open') && pin);
    set(o);
    pin = o;
  };
  addEventListener('click', (e) => {
    if (!inn(e.target)) set(false);
  });
  pm.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !inn(e.relatedTarget)) set(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pm.classList.contains('open')) {
      const i = pm.contains(document.activeElement);
      set(false);
      if (i) pb.focus();
    }
  });
}

const mb = $('.menu-b'),
  menu = $('#menu');
if (mb) {
  const set = (o) => {
    menu.hidden = !o;
    mb.setAttribute('aria-expanded', o);
    mb.textContent = o ? 'Close' : 'Menu';
    document.documentElement.classList.toggle('locked', o);
    $$('main,.end,.ft').forEach((e) => (e.inert = o));
  };
  mb.onclick = () => set(menu.hidden);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      set(false);
      mb.focus();
    }
  });
  $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
  matchMedia('(min-width:821px)').addEventListener('change', () => set(false));
}
