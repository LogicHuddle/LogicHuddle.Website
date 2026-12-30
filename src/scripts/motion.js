// Shared by every page: one animation loop, the scroll glide, how sections meet, the phone menu,
// and one problem turning into its fix. A page adds its own scene with LH.add({size, frame}).
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  sm = (a, b, v) => {
    v = cl((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  },
  mix = (a, b, t) => a + (b - a) * t;
const back = (x) => {
  const c = 1.2;
  x = cl(x);
  return x >= 1 ? 1 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
// write a style only when it changes
const put = (e, k, v) => {
  const c = e._s || (e._s = {});
  if (c[k] !== v) {
    c[k] = v;
    e.style[k] = v;
  }
};
const part = (el) => ({
  el,
  say: $('.say', el),
  a: $('p.a', el),
  b: $('p.b', el),
  mess: $('.mess', el),
  bub: $$('.bub', el),
  scr: $('.scr', el),
  p: $$('.pt', el),
  marks: $$('mark', el),
  arrs: $$('.arr', el),
});
// b runs 0 to 1: the words, the replies people get today, then the fix
function play(s, b, { X = 0, h = 1, H = innerHeight } = {}) {
  const key = ((b * 400) | 0) + '|' + (X | 0) + '|' + ((h * 50) | 0) + '|' + H;
  if (s.key === key) return;
  s.key = key;
  const was = s.was ?? -1;
  s.was = b;
  const v = (x) => (x ? 'visible' : 'hidden');
  put(s.say, 'visibility', 'visible');
  put(s.mess, 'visibility', v(b < 0.54));
  put(s.scr, 'visibility', v(b > 0.44));
  put(s.say, 'transform', `translate3d(${X.toFixed(1)}px,${((1 - h) * 24).toFixed(1)}px,0)`);
  put(s.say, 'opacity', h.toFixed(3));
  put(s.a, 'opacity', (1 - sm(0.42, 0.46, b)).toFixed(3));
  const z = back((b - 0.46) / 0.12);
  put(s.b, 'opacity', cl(z * 2).toFixed(3));
  put(s.b, 'transform', `scaleX(${mix(0.6, 1, z).toFixed(4)})`);
  if (b < 0.56 || was < 0.56)
    s.bub.forEach((e, j) => {
      const a = back((b - 0.07 - j * 0.08) / 0.09),
        d = sm(0.4 + j * 0.02, 0.5 + j * 0.02, b);
      put(
        e,
        'transform',
        `translate3d(0,${((1 - a) * 30 + d * H * 0.16).toFixed(1)}px,0) scale(${mix(0.92, 1, a).toFixed(4)}) rotate(${(d * (j % 2 ? 5 : -5)).toFixed(2)}deg)`,
      );
      put(e, 'opacity', (cl(a * 1.6) * (1 - d)).toFixed(3));
    });
  put(s.scr, 'transform', `translate3d(${X.toFixed(1)}px,0,0)`);
  const n = s.p.length;
  if (b > 0.44 || was > 0.44 || was < 0)
    s.p.forEach((e, j) => {
      const a = back((b - 0.5 - (j / n) * 0.32) / 0.16);
      put(e, 'transform', `translate3d(0,${((1 - a) * 46).toFixed(1)}px,0)`);
      put(e, 'opacity', cl(a * 1.6).toFixed(3));
    });
  if (b > 0.5 || was > 0.5)
    s.marks.forEach((m, j) => {
      const v = (sm(0.56 + j * 0.08, 0.66 + j * 0.08, b) * 100).toFixed(0) + '%';
      if (m._h !== v) m.style.setProperty('--hl', (m._h = v));
    });
  if (b > 0.5 || was > 0.5 || was < 0)
    s.arrs.forEach((e, j) => put(e, 'transform', `scaleX(${cl((b - 0.6 - j * 0.08) / 0.1).toFixed(3)})`));
}

const mq = matchMedia('(prefers-reduced-motion: reduce)'),
  fine = matchMedia('(hover: hover) and (pointer: fine)');
const V = {
  W: 0,
  H: 0,
  y: 0,
  dt: 0,
  now: 0,
  calm: mq.matches,
  small: false,
  moved: true,
  dirty: true,
  t0: performance.now(),
};
const scenes = [],
  add = (s) => {
    scenes.push(s);
    s.size && s.size(V);
    V.dirty = true;
  };
// Positions are read once per layout change, with nothing moved, never every frame.
const top = (e) => e.getBoundingClientRect().top + scrollY;

// How sections meet: a section rises the last stretch into place, on desktop only.
const rises = $$('[data-rise]').map((e) => ({ e }));
// The orange band "The fix" draws across; lists switch on in order; two weeks fill along their ruler.
const bands = $$('.bd').map((e) => ({ e, f: e.parentElement, r: e.nextElementSibling })),
  seqs = $$('[data-seq]').map((e) => ({ e, k: $$('.sq', e) }));
const weeks = $$('.wks').map((e) => ({ e, fill: $('.fill', e), mk: $('.mk', e), k: $$('.wk', e) })),
  endm = $$('.end').map((e) => ({ e, m: $('.mk', e) }));
const nav = $('.nav'),
  grounds = $$('[data-g]').map((e) => ({ e, g: e.dataset.g }));
const G = { light: '#f5f4f0', dark: '#1d1c19', orange: '#f7931e', sand: '#ebe9e2', none: '' };
function measure() {
  V.W = document.documentElement.clientWidth;
  V.H = innerHeight;
  V.small = V.W <= 820 || V.H <= 480;
  V.y = scrollY;
  rises.forEach((o) => put(o.e, 'transform', 'none'));
  // with reduced motion everything sits finished, whatever was half drawn when it was switched on
  if (V.calm)
    bands.forEach((o) => {
      put(o.e, 'transform', 'none');
      put(o.e, 'opacity', '1');
      if (o.r) put(o.r, 'opacity', '1');
    });
  scenes.forEach((s) => s.reset && s.reset(V));
  [...rises, ...grounds].forEach((o) => {
    const r = o.e.getBoundingClientRect();
    o.y = r.top + scrollY;
    o.h = r.height;
  });
  bands.forEach((o) => (o.y = top(o.f)));
  [...seqs, ...weeks, ...endm].forEach((o) => (o.y = top(o.e)));
  weeks.forEach((o) => (o.w = o.e.clientWidth));
  const end = document.documentElement.scrollHeight - V.H;
  rises.forEach((o) => (o.to = Math.min(0.9, Math.max(0.45, (o.y - end) / V.H + 0.04))));
  scenes.forEach((s) => s.size && s.size(V));
  V.dirty = true;
}
function shared({ y, H, W, calm, small, moved, dirty }) {
  if (!moved && !dirty) return;
  const live = !calm && !small;
  rises.forEach((o) => {
    const t = o.y - y;
    if (t > H * 1.3 || t < -H) return;
    const v = live ? H * 0.14 * (1 - sm(1.05, o.to, t / H)) : 0;
    put(o.e, 'transform', v > 0.2 ? `translate3d(0,${v.toFixed(1)}px,0)` : 'none');
  });
  if (!calm)
    bands.forEach((o) => {
      const t = o.y - y;
      if (t > H * 1.2 || t < -H * 0.4) return;
      const z = back((H * 0.96 - t) / (H * 0.14));
      put(o.e, 'transform', `scaleX(${mix(0.35, 1, z).toFixed(3)})`);
      put(o.e, 'opacity', cl(z * 2.5).toFixed(3));
      if (o.r) put(o.r, 'opacity', sm(0.4, 1, z).toFixed(3));
    });
  seqs.forEach((o) => {
    const n = calm
      ? 99
      : Math.max(0, Math.ceil((cl((H * 0.86 - o.y + y) / (H * 0.5)) * o.k.length) / 0.95 - 0.5));
    if (n === o.n) return;
    o.n = n;
    o.k.forEach((k, i) => k.classList.toggle('on', i < n));
  });
  weeks.forEach((o) => {
    const t = o.y - y;
    if (t > H * 1.2 || t < -H * 0.6) return;
    const p = calm ? 1 : cl((H * 0.8 - t) / (H * 0.55));
    put(o.fill, 'transform', `${W <= 820 ? 'scaleY' : 'scaleX'}(${p.toFixed(4)})`);
    put(o.mk, 'transform', `translate3d(${(cl(p, 0.03, 0.97) * o.w).toFixed(1)}px,0,0)`);
    o.k.forEach((k, i) => k.classList.toggle('on', p > i * 0.5 + 0.02));
  });
  endm.forEach((o) => {
    if (!o.m) return;
    const t = o.y - y;
    if (t > H * 1.2) return;
    const p = calm ? 1 : sm(1, Math.max(0.62, o.to || 0), t / H);
    put(o.m, 'transform', `translate3d(${mix(W * 0.42, 0, p).toFixed(1)}px,0,0)`);
  });
  // the menu bar sits on the ground of the section under it
  let g = 'none';
  grounds.forEach((o) => {
    if (o.y - y <= 40) g = o.g;
  });
  if (g !== V.g) {
    V.g = g;
    // frosted glass in the colour of the section; clear over the building, where nothing runs under it
    const glass = g !== 'sand' && g !== 'none';
    if (glass) nav.style.setProperty('--bar', G[g]);
    nav.classList.toggle('glass', glass);
    nav.classList.toggle('inv', g === 'light' || g === 'orange' || g === 'sand');
    nav.classList.toggle('org', g === 'orange');
  }
}

// The glide: on desktop with a mouse, a wheel push coasts and settles. Everything else scrolls natively.
const gl = { on: false, moving: false, cur: 0, target: 0, wrote: 0 },
  follow = () => {
    gl.cur = gl.target = gl.wrote = scrollY;
    gl.moving = false;
  };
const setGlide = () => {
  V.calm = mq.matches;
  gl.on = fine.matches && !V.calm;
  follow();
  V.dirty = true;
};
fine.addEventListener('change', setGlide);
mq.addEventListener('change', () => {
  setGlide();
  measure();
});
const own = (e) => {
  for (let n = e.target; n && n !== document.body && n.nodeType === 1; n = n.parentElement) {
    const o = getComputedStyle(n).overflowY;
    if (
      (o === 'auto' || o === 'scroll') &&
      n.scrollHeight > n.clientHeight + 1 &&
      (e.deltaY < 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1)
    )
      return true;
  }
  return document.documentElement.classList.contains('locked');
};
addEventListener(
  'wheel',
  (e) => {
    if (!gl.on || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || own(e)) return;
    e.preventDefault();
    if (!gl.moving) follow();
    gl.target += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    gl.moving = true;
  },
  { passive: false },
);
addEventListener(
  'scroll',
  () => {
    if (Math.abs(scrollY - gl.wrote) > 1) follow();
  },
  { passive: true },
);
let last = performance.now(),
  ly = -1;
function frame(now) {
  const gap = now - last;
  V.dt = Math.min(0.05, gap / 1000);
  V.now = now;
  last = now;
  if (gap > 250) follow();
  if (gl.moving) {
    const max = document.documentElement.scrollHeight - innerHeight;
    gl.target = cl(gl.target, 0, max);
    gl.cur += (gl.target - gl.cur) * (1 - Math.exp(-7 * V.dt));
    if (Math.abs(gl.target - gl.cur) < 0.5) {
      gl.cur = gl.target;
      gl.moving = false;
    }
    scrollTo(0, gl.cur);
    gl.wrote = gl.cur;
  }
  V.glide = gl.on;
  V.y = scrollY;
  V.moved = V.y !== ly;
  ly = V.y;
  shared(V);
  scenes.forEach((s) => s.frame && s.frame(V));
  V.dirty = false;
  requestAnimationFrame(frame);
}
export const LH = {
  put,
  $,
  $$,
  cl,
  sm,
  mix,
  back,
  part,
  play,
  add,
  top,
  V,
  jump: (y) => {
    scrollTo({ top: y, behavior: 'instant' });
    follow();
  },
};
setGlide();
measure();
new ResizeObserver(measure).observe(document.body);
addEventListener('resize', measure);
requestAnimationFrame(frame);
