// Contact: every tap rewrites the message, and Send posts it to functions/api/contact.ts.
import { mailLink, writeEmail } from '../data/enquiry';

const form = document.querySelector<HTMLFormElement>('#ask');
if (form) {
  const el = <T extends HTMLElement>(s: string) => form.querySelector<T>(s)!;
  const text = el('.mail-t'),
    send = el<HTMLButtonElement>('.mail .btn'),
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
  form.addEventListener('input', write);
  // the browser may bring back earlier picks after Back
  addEventListener('pageshow', write);
  write();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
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
    if (!ok) {
      failed.hidden = false;
      return;
    }
    const b = document.createElement('b');
    b.textContent = 'Sent. Thank you.';
    done.replaceChildren(b, `We'll reply to ${body.get('email')} within a day.`);
    el('.mail-w').hidden = true;
    done.focus();
  });
}
