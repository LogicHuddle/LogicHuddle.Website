// Inner pages: the window plays its problem once, and the small controls.
import { LH } from './motion.js';
const { $, $$, sm, part, play, add } = LH;
const win = $('.win.solo'),
  s = win && part($('.part', win));
if (s) {
  // It opens on today, with the replies already there, waits, then plays the fix once.
  const tabs = $$('.sw2 button', win);
  let b = 0.36,
    to = 0.36,
    mine = false,
    clock = 0,
    f = -1;
  tabs.forEach(
    (t, i) =>
      (t.onclick = () => {
        mine = true;
        to = i ? 1 : 0.36;
        if (!i) b = 0;
      }),
  );
  add({
    frame(V) {
      if (!mine) {
        if (!V.moved) clock += V.dt;
        to = V.calm || clock > 2.6 ? 1 : 0.36;
      }
      // it holds still while the page scrolls, unless it is part way through
      if (V.calm) b = to;
      else if (b !== 0.36 || !V.moved) b = b < to ? Math.min(to, b + V.dt * (b < 0.36 ? 0.25 : 0.38)) : to;
      const live = b !== to;
      if (s.live !== live) {
        s.live = live;
        s.el.classList.toggle('live', live);
      }
      play(s, b, { h: V.calm ? 1 : sm(0, 0.07, b), H: V.H });
      const n = b > 0.46 ? 1 : 0;
      if (n !== f) {
        f = n;
        tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === n));
      }
    },
  });
}
$$('.copy-c').forEach(
  (c) =>
    (c.onclick = async () => {
      try {
        await navigator.clipboard.writeText(c.previousElementSibling.textContent.trim());
        c.textContent = 'Copied';
      } catch {
        c.textContent = 'Select and copy';
      }
      setTimeout(() => (c.textContent = 'Copy'), 1800);
    }),
);
// The studio's day, 10 to 7 in Bengaluru, with the time now
const day = $('.day');
if (day) {
  const f = () => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      })
        .formatToParts(new Date())
        .map((x) => [x.type, x.value]),
    );
    const h = +p.hour + p.minute / 60,
      wk = !['Sat', 'Sun'].includes(p.weekday),
      open = wk && h >= 10 && h < 19,
      mon = ['Sat', 'Sun'].includes(p.weekday) || (p.weekday === 'Fri' && h >= 19);
    $('.st', day).textContent =
      (open ? 'Open now. ' : mon ? 'Closed now. Open Monday at 10. ' : 'Closed now. Open at 10. ') +
      'It is ' +
      (p.hour % 12 || 12) +
      ':' +
      p.minute +
      (p.hour < 12 ? ' am' : ' pm') +
      ' in Bengaluru.';
    $('.mk', day).style.left = LH.cl((h - 10) / 9, 0.012, 0.988) * 100 + '%';
    day.classList.add('on');
  };
  f();
  setInterval(f, 15000);
}
const rc = $('.rl a[aria-current]');
if (rc) {
  const u = rc.closest('ul');
  u.scrollLeft = rc.parentElement.offsetLeft - 20;
}
const form = $('form.cf'),
  pick = new URLSearchParams(location.search).get('problem');
if (form && pick)
  $$('option', form).forEach((o) => {
    if (o.dataset.p === pick) o.selected = true;
  });
if (form)
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form),
      L = [
        ['Name', 'name'],
        ['Work email', 'email'],
        ['Company', 'company'],
        ['The problem', 'problem'],
        ["What's happening", 'message'],
      ]
        .filter(([, k]) => d.get(k))
        .map(([l, k]) => l + ': ' + d.get(k))
        .join('\n');
    const u =
      'mailto:' +
      form.dataset.email +
      '?subject=' +
      encodeURIComponent('Two-week start') +
      '&body=' +
      encodeURIComponent(L);
    const o = $('.draft');
    o.hidden = false;
    $('a', o).href = u;
    $('pre', o).textContent = L;
    $('a', o).focus();
  });
