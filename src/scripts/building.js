// The home page with the building: the mark stands up, and its floors light one problem at a time.
import { LH } from './motion.js';
const { $, $$, cl, sm, mix, put, add, top, jump } = LH;
const film = $('.film'),
  stage = $('.stage'),
  solve = $('.solve'),
  hold = $('.hold'),
  cases = $('.cases');
const cv = $('canvas', stage),
  cx = cv.getContext('2d'),
  beats = $$('.beat'),
  th = $('.tag.h'),
  tl = $('.tag.l'),
  fls = $$('.flr'),
  btn = $('.pause');
let W = 0,
  H = 0,
  CH = 0,
  D = 1,
  PL = 0,
  CW = 0,
  FW = [],
  phone = false,
  calm = false,
  paused = false,
  cam = {},
  cur = 0,
  clock = 0,
  TF = 0,
  run = 1,
  TS = 0,
  TH = 0,
  KH = 0,
  key = '';
btn.onclick = () => {
  paused = !paused;
  btn.textContent = paused ? 'Play motion' : 'Pause motion';
  btn.setAttribute('aria-pressed', paused);
};
function P(x, y, z) {
  const dx = x - 50,
    dy = y - 50,
    xr = dx * cam.c - dy * cam.s,
    yr = dx * cam.s + dy * cam.c;
  return [cam.x + xr * cam.k, cam.y + (yr * cam.se - z * cam.ce) * cam.k];
}
function poly(p, f) {
  cx.beginPath();
  cx.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length; i++) cx.lineTo(p[i][0], p[i][1]);
  cx.closePath();
  cx.fillStyle = f;
  cx.fill();
}
function box(b) {
  const { x0, y0, x1, y1, z0, z1 } = b;
  if (z1 - z0 > 0.05) {
    poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], b.c[1]);
    poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], b.c[2]);
  }
  poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], b.c[0]);
}
const OR = ['#f7931e', '#d9770c', '#b96204'],
  BK = ['#23221f', '#171614', '#0c0c0b'];
// windows on the two faces the camera sees: one light value each, in floor order with a little scatter
const rnd = (n) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const face = (b, ax) => {
  const len = ax ? b.y1 - b.y0 : b.x1 - b.x0,
    n = Math.max(2, Math.round(len / 6.2)),
    F = 5,
    g = len / n,
    out = [];
  for (let f = 0; f < F; f++)
    for (let i = 0; i < n; i++)
      out.push({ ax, f, a: i * g + g * 0.24, w: g * 0.52, r: rnd(f * 31 + i * 7 + len + ax * 13) });
  return out;
};
const trace = (p) => {
  cx.moveTo(p[0][0], p[0][1]);
  cx.lineTo(p[1][0], p[1][1]);
  cx.lineTo(p[2][0], p[2][1]);
  cx.lineTo(p[3][0], p[3][1]);
  cx.closePath();
};
function windows(b, on, t, hot) {
  if (b.z1 < 9) return;
  const fh = (b.z1 - 3) / 5,
    h = fh * 0.56,
    dark = [],
    cream = [],
    warm = [],
    part = [];
  for (const w of b.win) {
    const z = 2.4 + w.f * fh,
      p = w.ax
        ? [
            P(b.x1, b.y0 + w.a, z),
            P(b.x1, b.y0 + w.a + w.w, z),
            P(b.x1, b.y0 + w.a + w.w, z + h),
            P(b.x1, b.y0 + w.a, z + h),
          ]
        : [
            P(b.x0 + w.a, b.y1, z),
            P(b.x0 + w.a + w.w, b.y1, z),
            P(b.x0 + w.a + w.w, b.y1, z + h),
            P(b.x0 + w.a, b.y1, z + h),
          ];
    const l = sm(0, 0.5, on - w.f - w.r * 0.45),
      tw = l > 0.98 && w.r > 0.78 ? 0.72 + 0.28 * Math.sin(t * (0.5 + w.r) + w.r * 40) : 1,
      k = l * tw;
    if (k > 0.985) (w.f === hot ? warm : cream).push(p);
    else {
      dark.push(p);
      if (k > 0.01) part.push([p, k, w.f === hot]);
    }
  }
  for (const [g, c] of [
    [dark, '#302e29'],
    [cream, '#ffdca8'],
    [warm, '#f7931e'],
  ])
    if (g.length) {
      cx.beginPath();
      g.forEach(trace);
      cx.fillStyle = c;
      cx.fill();
    }
  for (const [p, k, o] of part) {
    cx.globalAlpha = k;
    poly(p, o ? '#f7931e' : '#ffdca8');
  }
  cx.globalAlpha = 1;
}
// painter order for separated boxes, camera azimuth 0..90
function behind(a, b) {
  if (a.z1 <= b.z0 + 0.01) return true;
  if (b.z1 <= a.z0 + 0.01) return false;
  if (a.y1 <= b.y0 + 0.01) return true;
  if (b.y1 <= a.y0 + 0.01) return false;
  return a.x1 <= b.x0 + 0.01;
}
function order(l) {
  const out = [],
    n = l.length,
    used = new Uint8Array(n);
  for (let c = 0; c < n; c++) {
    let pick = -1;
    for (let i = 0; i < n && pick < 0; i++) {
      if (used[i]) continue;
      let ok = true;
      for (let j = 0; j < n; j++)
        if (!used[j] && j !== i && overlap(l[j], l[i]) && behind(l[j], l[i])) {
          ok = false;
          break;
        }
      if (ok) pick = i;
    }
    if (pick < 0) pick = used.indexOf(0);
    used[pick] = 1;
    out.push(l[pick]);
  }
  return out;
}
function overlap(a, b) {
  return true;
}
function draw(p, t, intro) {
  const drop = sm(0.05, 0.2, p),
    turn = sm(0.06, 0.9, p),
    stand = sm(0.04, 0.2, p),
    away = sm(0.08, 0.16, p) * (1 - sm(0.17, 0.25, p)),
    on = p >= 0.9 ? 6 : cl((p - F0) / FS, 0, 5) + (p > F0 ? 0.0 : 0),
    hot = p > F0 && p < 0.9 ? Math.min(4, Math.floor((p - F0) / FS)) : -1,
    nm = sm(0.22, 0.27, p);
  const el = mix(mix(Math.PI / 2, 1.2, intro), 0.56, drop),
    az = mix(mix(0, 0.1, intro), 0.74, turn) + (calm ? 0 : Math.sin(t * 0.8) * 0.035);
  cam = { c: Math.cos(az), s: Math.sin(az), se: Math.sin(el), ce: Math.cos(el) };
  if (phone) {
    cam.k = Math.min(W * 0.0084, H * 0.0042) * mix(1, 0.9, drop);
    cam.x = W * 0.5;
    cam.y = H * mix(0.31, 0.365, drop);
  } else {
    cam.k = Math.min(CW * 0.0062, H * 0.0084) * mix(1, 0.74, drop);
    cam.x = PL + CW * mix(0.72, W <= 1180 ? 0.7 : 0.61, drop);
    cam.y = H * mix(0.53, 0.63, drop);
  }
  cx.setTransform(D, 0, 0, D, 0, 0);
  cx.clearRect(0, 0, W, CH);
  const hh = mix(mix(0.2, 7, intro), 54, stand),
    hl = mix(mix(0.2, 4, intro), 9, stand),
    o = [-30 * away, 30 * away, 0];
  const L = [
    { x0: 14, y0: 12, x1: 30, y1: 72, z0: 0, z1: hl, c: OR },
    { x0: 14, y0: 72, x1: 86, y1: 88, z0: 0, z1: hl, c: OR },
  ].map((b) => ({ ...b, x0: b.x0 + o[0], x1: b.x1 + o[0], y0: b.y0 + o[1], y1: b.y1 + o[1] }));
  const B = [
    { x0: 36, y0: 12, x1: 51, y1: 66, z0: 0, z1: hh, c: BK },
    { x0: 71, y0: 12, x1: 86, y1: 66, z0: 0, z1: hh, c: BK },
    { x0: 51, y0: 31, x1: 71, y1: 46, z0: 0, z1: hh, c: BK },
  ];
  B.forEach((b, i) => (b.win = WIN[i]));
  if (phone) cam.k *= 1 - 0.16 * away;
  else {
    cam.k *= 1 - 0.12 * away;
    cam.x += CW * 0.03 * away;
  }
  // one shadow, one fill
  cx.beginPath();
  for (const b of [...L, ...B]) {
    const q = b.z1 * 0.55,
      r = b.z1 * 0.32;
    const pts = [
      [b.x0, b.y0],
      [b.x1, b.y0],
      [b.x1 + q, b.y0 + r],
      [b.x1 + q, b.y1 + r],
      [b.x0 + q, b.y1 + r],
      [b.x0, b.y1],
    ];
    pts.forEach((v, i) => {
      const s = P(v[0], v[1], 0);
      i ? cx.lineTo(...s) : cx.moveTo(...s);
    });
    cx.closePath();
  }
  cx.fillStyle = 'rgba(18,18,16,.13)';
  cx.fill('nonzero');
  for (const b of order([...L, ...B])) {
    box(b);
    if (b.win) windows(b, on, t, hot);
  }
  lab(th, P(61, 38, hh), -0.5, -0.5);
  th.style.opacity = tl.style.opacity = 1 - nm;
  // No room beside the building on phones and tablets: show only the floor being lit, on the building.
  const one = W <= 1180;
  fls.forEach((e, i) => {
    const fh = (hh - 3) / 5,
      q = one ? P(86, 66, 2.4 + (i + 0.3) * fh) : P(86, 12, 2.4 + (i + 0.3) * fh);
    put(e, 'opacity', nm.toFixed(3));
    const k = 'flr' + (i === hot ? ' on' : on > i + 0.6 ? ' lit' : '');
    if (e.className !== k) e.className = k;
    const x = one ? cl(q[0] - FW[i] / 2, 10, W - FW[i] - 10) : Math.min(q[0] + 16, W - PL - Math.max(...FW));
    e.style.transform = `translate3d(${x.toFixed(1)}px,${(q[1] - 14).toFixed(1)}px,0)`;
  });
  const lp = P(58 + o[0], 80 + o[1], hl);
  lab(tl, lp, -0.5, -0.5);
}
function lab(el, q, ax, ay) {
  const ew = el.offsetWidth,
    eh = el.offsetHeight,
    x = cl(q[0] + ew * ax, 10, W - ew - 10),
    y = cl(q[1] + eh * ay, 72, H - eh - 20);
  el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
}
const WIN = [
  { x0: 36, y0: 12, x1: 51, y1: 66 },
  { x0: 71, y0: 12, x1: 86, y1: 66 },
  { x0: 51, y0: 31, x1: 71, y1: 46 },
].map((b) => [...face(b, 0), ...face(b, 1)]);
const F0 = 0.26,
  FS = 0.128,
  R = [
    [-1, -1, 0.05, 0.09],
    [0.1, 0.14, 0.21, 0.25],
    ...[0, 1, 2, 3, 4].map((i) => [
      F0 + i * FS,
      F0 + i * FS + 0.025,
      F0 + (i + 1) * FS - 0.025,
      F0 + (i + 1) * FS,
    ]),
    [0.905, 0.93, 2, 3],
  ];
// When each part of a floor's story appears, as a share of that floor's scroll.
const STEP_AT = [0.02, 0.1, 0.24, 0.34];
const steps = $$('.beat.ex').map((b) => $$('.st0', b));
add({
  reset() {
    [stage, cases].forEach((e) => put(e, 'transform', 'none'));
    cases.style.position = 'relative';
    put(stage, 'opacity', '1');
    put(cases, 'opacity', '1');
  },
  size(V) {
    W = stage.clientWidth;
    H = stage.clientHeight;
    phone = W <= 820 && H > 480;
    PL = parseFloat(getComputedStyle(beats[0].parentElement).left);
    CW = W - 2 * PL;
    D = Math.min(devicePixelRatio || 1, phone ? 1.25 : 2);
    CH = phone ? H * 0.62 : H;
    cv.style.height = CH + 'px';
    cv.width = W * D;
    cv.height = CH * D;
    FW = fls.map((e) => e.offsetWidth + 6);
    TF = top(film);
    run = Math.max(1, film.offsetHeight - 2 * H);
    TS = top(solve);
    TH = top(hold);
    KH = cases.offsetHeight;
    key = '';
    const on = !V.small && !V.calm;
    cases.style.position = on ? 'sticky' : 'relative';
    cases.style.top = on ? Math.min(0, V.H - KH) + 'px' : 'auto';
  },
  frame(V) {
    calm = V.calm;
    const { y, dt } = V,
      goal = cl((y - TF) / run),
      cs = cl((V.H - TS + y) / V.H);
    cur = calm || V.glide ? goal : cur + (goal - cur) * (1 - Math.exp(-9 * dt));
    if (Math.abs(goal - cur) < 0.0002) cur = goal;
    if (cs < 1) {
      if (!calm && !paused && !V.small) clock += dt;
      const intro = calm ? 1 : 1 - Math.pow(1 - cl((V.now - V.t0 - 150) / 1500), 3),
        k = [cur, clock, intro].join();
      if (k !== key) {
        key = k;
        draw(cur, clock, intro);
        // inside a floor: what people say today, then the fix, then what it gives you
        steps.forEach((list, f) => {
          const q = (cur - F0 - f * FS) / FS;
          if (q < -0.1 || q > 1.1) return;
          list.forEach((e, n) => {
            const at = STEP_AT[n],
              v = calm ? 1 : sm(at, at + 0.12, q);
            put(e, 'opacity', v.toFixed(3));
            put(e, 'transform', `translate3d(0,${((1 - v) * 22).toFixed(1)}px,0)`);
          });
        });
        beats.forEach((b, i) => {
          const [a, a2, z, z2] = R[i],
            o = Math.min(i ? sm(a, a2, cur) : 1, 1 - sm(z, z2, cur));
          put(b, 'opacity', o.toFixed(3));
          put(b, 'visibility', o < 0.02 ? 'hidden' : 'visible');
          put(
            b,
            'transform',
            calm
              ? 'none'
              : `translate3d(0,${((i ? 1 - sm(a, a2, cur) : 0) * 36 - sm(z, z2, cur) * 36).toFixed(1)}px,0)`,
          );
        });
      }
    }
    if (!calm && !V.small) {
      put(stage, 'opacity', (1 - 0.4 * cs).toFixed(3));
      const cc = cl((V.H - (TH + KH - y)) / V.H);
      if (cc) put(cases, 'transform', `scale(${(1 - 0.03 * cc).toFixed(4)})`);
      put(cases, 'opacity', (1 - 0.4 * cc).toFixed(3));
    }
  },
});
// a control reached by keyboard is never left under the section lying over it
stage.addEventListener('focusin', (e) => {
  if (e.target.matches(':focus-visible') && scrollY > TF + run + 8) jump(TF + run);
});
cases.addEventListener('focusin', (e) => {
  const end = TH + KH - LH.V.H;
  if (!LH.V.small && !LH.V.calm && e.target.matches(':focus-visible') && scrollY > end + 8)
    jump(Math.min(end, TH + e.target.getBoundingClientRect().top - cases.getBoundingClientRect().top - 160));
});
