// Runs at /api/contact (see index.ts). It emails the enquiry to us through Resend.
// Set RESEND_API_KEY as a secret in Cloudflare. CONTACT_FROM must be on a domain verified in Resend.
import { readEnquiry, subject, writeEmail } from '../src/data/enquiry';
import { site } from '../src/data/site';
import { solutions } from '../src/data/solutions';

interface Limit {
  limit(o: { key: string }): Promise<{ success: boolean }>;
}

export interface Env {
  PER_PERSON?: Limit;
  EVERYONE?: Limit;
  RESEND_API_KEY?: string;
  CONTACT_FROM?: string;
  CONTACT_TO?: string;
}

export async function sendEnquiry(request: Request, env: Env): Promise<Response> {
  const wantsJson = request.headers.get('accept')?.includes('application/json');
  const answer = (status: number, sent: boolean, text: string) =>
    wantsJson
      ? Response.json({ sent }, { status })
      : new Response(text, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const sorry = `It didn't go through. Please write to ${site.email}.`;

  // only our own pages may post here
  if (request.headers.get('origin') !== new URL(request.url).origin) return answer(403, false, sorry);
  if (Number(request.headers.get('content-length') ?? 0) > 10_000) return answer(413, false, sorry);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return answer(400, false, sorry);
  }
  const thanks = "Sent. Thank you. We'll reply within a day.";
  // a program filled in the hidden box: say thanks, send nothing
  if (form.get('leave_empty')) return answer(200, true, thanks);

  const enquiry = readEnquiry(
    form,
    solutions.map((s) => s.quote),
  );
  if (!enquiry) return answer(400, false, 'Please go back and check your email address.');
  if (!env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not set, so the enquiry was not sent');
    return answer(503, false, sorry);
  }

  // one visitor, one address, then everyone: stop at the first that has sent too many
  const visitor = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const allowed =
    (await within(env.PER_PERSON, `ip:${visitor}`)) &&
    (await within(env.PER_PERSON, `email:${enquiry.email!.toLowerCase()}`)) &&
    (await within(env.EVERYONE, 'all'));
  if (!allowed) return answer(429, false, sorry);

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM ?? `LogicHuddle website <website@logichuddle.com>`,
        to: [env.CONTACT_TO ?? site.email],
        reply_to: enquiry.email,
        subject: `${subject}: ${enquiry.email}`,
        text: writeEmail(enquiry),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (r.ok) return answer(200, true, thanks);
    console.error('Resend refused the email', r.status);
  } catch (e) {
    console.error('Resend could not be reached', e instanceof Error ? e.name : '');
  }
  return answer(502, false, sorry);
}

const within = async (limit: Limit | undefined, key: string) =>
  !limit || (await limit.limit({ key })).success;
