// Contact: one question at a time. Every tap rewrites the message, and Send posts it to worker/contact.ts.
import { mailLink, writeEmail } from '../data/enquiry';
import { count } from './analytics';

const form = document.querySelector<HTMLFormElement>('#ask');
if (form) {
  const el = <T extends HTMLElement>(s: string) => form.querySelector<T>(s)!;
  const text = el('.mail-t'),
    send = el<HTMLButtonElement>('[type=submit]'),
    failed = el('.mail-x'),
    done = el('.mail-s');

  const pick = new URLSearchParams(location.search).get('problem');
  form.querySelectorAll<HTMLInputElement>('[data-p]').forEach((i) => {
    if (i.dataset.p === pick) i.checked = true;
  });

  const write = () => {
    const d = new FormData(form);
    text.textContent = writeEmail({
      problems: d.getAll('problem').map(String),
      team: d.get('team')?.toString(),
      call: d.get('call')?.toString(),
      email: el<HTMLInputElement>('[name=email]').value.trim(),
    });
    el<HTMLAnchorElement>('.mail-x a').href = mailLink(form.dataset.email!, text.textContent);
  };
  form.addEventListener('input', () => {
    write();
    label();
  });
  // the browser may bring back earlier picks after Back
  addEventListener('pageshow', write);
  write();

  // the steps
  const steps = [...form.querySelectorAll<HTMLFieldSetElement>('.step')],
    go = el<HTMLButtonElement>('.ask-go'),
    back = el<HTMLButtonElement>('.ask-b'),
    bars = [...form.querySelectorAll('.ask-p i')],
    last = steps.length - 1;
  let at = 0,
    furthest = 0;
  const label = () => {
    const picked = !!steps[at].querySelector(':checked');
    go.textContent = picked ? 'Next' : 'Skip';
    go.classList.toggle('quiet', !picked);
  };
  const show = (n: number, focus = true) => {
    form.classList.toggle('rev', n < at);
    at = n;
    steps.forEach((q, i) => (q.hidden = i !== n));
    bars.forEach((b, i) => b.classList.toggle('on', i <= n));
    el('.ask-n').textContent = `Question ${n + 1} of ${steps.length}`;
    back.hidden = n === 0;
    go.hidden = n === last;
    send.hidden = n !== last;
    // the email box is checked only when it is on screen
    form.noValidate = n !== last;
    failed.hidden = true;
    label();
    if (focus) steps[n].querySelector('legend')!.focus({ preventScroll: true });
    if (focus && form.getBoundingClientRect().top < 0) form.scrollIntoView();
  };
  // each step is a page in the browser's history, so the phone's own Back button works too
  const next = () => {
    if (at === last) return;
    history.pushState({ q: at + 1 }, '');
    show(at + 1);
    if (at > furthest) {
      furthest = at;
      count('contact_form_step', { step: `Question ${at + 1}` });
    }
  };
  el('.ask-h').hidden = false;
  form.classList.add('wiz');
  history.replaceState({ q: 0 }, '');
  show(0, false);
  addEventListener('popstate', (e) => {
    if (!form.classList.contains('sent')) show(e.state?.q ?? 0);
  });
  go.addEventListener('click', next);
  back.addEventListener('click', () => history.back());
  // one answer is enough on these two: a tap moves on. Arrow keys only choose, so Next stays for the keyboard.
  let tapped = false;
  form.addEventListener('pointerdown', () => (tapped = true));
  form.addEventListener('keydown', () => (tapped = false));
  form.addEventListener('click', (e) => {
    const i = e.target as HTMLInputElement;
    if (i.type !== 'radio' || !tapped) return;
    const was = at;
    setTimeout(() => at === was && next(), 260);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (at !== last) return next();
    const body = new FormData(form);
    send.disabled = true;
    send.textContent = 'Sending';
    failed.hidden = true;
    let ok = false;
    try {
      const r = await fetch(form.action, {
        method: 'POST',
        body,
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      });
      ok = r.ok && (await r.json()).sent === true;
    } catch {
      ok = false;
    }
    send.disabled = false;
    send.textContent = ok ? 'Send' : 'Try again';
    count(ok ? 'generate_lead' : 'contact_form_failed');
    if (!ok) {
      failed.hidden = false;
      return;
    }
    const b = document.createElement('b');
    b.textContent = 'Sent. Thank you.';
    done.replaceChildren(b, `We'll reply to ${body.get('email')} within a day.`);
    steps[last].hidden = el('.ask-h').hidden = el('.ask-f').hidden = true;
    form.classList.add('sent');
    done.focus();
  });
}
