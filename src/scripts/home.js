// The home page below the hero: the fold-out panels and Tailor's demo.
import { LH } from './motion.js';
const { $, $$ } = LH;
// Five panels, one open at a time.
const fps = $$('.fp');
fps.forEach(
  (p) =>
    ($('.fb', p).onclick = () => {
      if (LH.V.small && p.classList.contains('open')) {
        p.classList.remove('open');
        $('.fb', p).setAttribute('aria-expanded', false);
        return;
      }
      fps.forEach((o) => {
        const on = o === p;
        o.classList.toggle('open', on);
        $('.fb', o).setAttribute('aria-expanded', on);
      });
    }),
);
// Tailor: the command types itself, then the page it made is drawn. Once on arrival, then whenever a name is pressed.
const mkr = $('.mkr'),
  ty = $('.ty', mkr),
  mbs = $$('.mc button', mkr),
  ims = $$('.mp img', mkr);
let tk = 0;
const show = (n) => {
  ims.forEach((m, i) => {
    m.hidden = i !== n;
    m.classList.toggle('on', i === n);
  });
  mkr.classList.remove('typing');
};
const make = (n) => {
  clearInterval(tk);
  mbs.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  const t = mbs[n].dataset.t;
  if (LH.V.calm) {
    ty.textContent = t;
    show(n);
    return;
  }
  let c = 0;
  mkr.classList.add('typing');
  ty.textContent = '';
  tk = setInterval(() => {
    ty.textContent = t.slice(0, ++c);
    if (c >= t.length) {
      clearInterval(tk);
      setTimeout(() => {
        if (ty.textContent === t) show(n);
      }, 220);
    }
  }, 34);
};
mbs.forEach((b, i) => (b.onclick = () => make(i)));
const io = new IntersectionObserver(
  ([e]) => {
    if (e.isIntersecting) {
      io.disconnect();
      make(0);
    }
  },
  { threshold: 0.45 },
);
io.observe($('.mb', mkr));
