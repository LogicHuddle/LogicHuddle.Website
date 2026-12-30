import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../../worker/index';
import { mailLink, writeEmail } from './enquiry';

const assets = { fetch: async () => new Response('a page') };
const url = 'https://logichuddle.com/api/contact';
const post = (
  fields: [string, string][],
  env = { RESEND_API_KEY: 'test' } as object,
  origin = 'https://logichuddle.com',
) => {
  const body = new FormData();
  fields.forEach(([k, v]) => body.append(k, v));
  const request = new Request(url, { method: 'POST', body, headers: { origin, accept: 'application/json' } });
  return worker.fetch(request, { ...env, ASSETS: assets });
};
const resend = (status = 200) => {
  const f = vi.fn(async (_url: string, _init: RequestInit) => new Response('{}', { status }));
  vi.stubGlobal('fetch', f);
  return f;
};
const good: [string, string][] = [
  ['email', 'asha@example.com'],
  ['problem', "Who still hasn't paid us?"],
  ['team', '11 to 50'],
  ['call', 'This week'],
];
afterEach(() => vi.unstubAllGlobals());

describe('the message', () => {
  it('reads properly with every answer', () => {
    expect(
      writeEmail({
        problems: ["Who still hasn't paid us?", 'Something else'],
        team: '11 to 50',
        call: 'This week',
        email: 'asha@example.com',
      }),
    ).toBe(
      'Hi LogicHuddle,\n\nThis is what\'s slowing us down:\n- "Who still hasn\'t paid us?"\n- And something else\n\nWe are 11 to 50 people.\nCould we talk this week?\n\nReply to me at asha@example.com.',
    );
  });
  it('reads properly with none', () => {
    expect(writeEmail({ problems: [] })).toBe(
      "Hi LogicHuddle,\n\nI'd like to talk about what's slowing us down.\n\nThanks",
    );
  });
  it('opens in an email app with its line breaks', () => {
    expect(mailLink('hello@logichuddle.com', 'a\nb & c')).toBe(
      'mailto:hello@logichuddle.com?subject=A%20two-week%20start&body=a%0D%0Ab%20%26%20c',
    );
  });
});

describe('sending', () => {
  it('emails us, with replies going to the visitor', async () => {
    const f = resend();
    const r = await post(good);
    expect([r.status, await r.json()]).toEqual([200, { sent: true }]);
    const mail = JSON.parse(String(f.mock.calls[0][1].body));
    expect(mail.to).toEqual(['hello@logichuddle.com']);
    expect(mail.reply_to).toBe('asha@example.com');
    expect(mail.text).toContain("Who still hasn't paid us?");
  });
  it("drops text we didn't offer", async () => {
    const f = resend();
    await post([
      ['email', 'a@example.com'],
      ['problem', 'Buy now http://spam.example'],
      ['team', '<b>x</b>'],
    ]);
    expect(String(f.mock.calls[0][1].body)).not.toMatch(/spam|<b>/);
  });
  it.each(['', 'asha', 'a@b', 'a@example.com\nbcc: b@example.com', 'a@example.com, b@example.com'])(
    'refuses the address %j',
    async (email) => {
      const f = resend();
      expect((await post([['email', email]])).status).toBe(400);
      expect(f).not.toHaveBeenCalled();
    },
  );
  it('sends nothing for a filled hidden box or another website', async () => {
    const f = resend();
    await post([...good, ['leave_empty', 'x']]);
    expect((await post(good, undefined, 'https://other.example')).status).toBe(403);
    expect(f).not.toHaveBeenCalled();
  });
  it('stops when one visitor, one address or everyone sends too much', async () => {
    const f = resend();
    const after = (blocked: string) => ({
      limit: async ({ key }: { key: string }) => ({ success: !key.startsWith(blocked) }),
    });
    for (const blocked of ['ip:', 'email:asha@example.com', 'all']) {
      const env = { RESEND_API_KEY: 'test', PER_PERSON: after(blocked), EVERYONE: after(blocked) };
      expect((await post(good, env)).status).toBe(429);
    }
    expect(f).not.toHaveBeenCalled();
  });
  it('says so when it could not send', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    resend(422);
    expect((await post(good)).status).toBe(502);
    expect((await post(good, {})).status).toBe(503);
  });

  it('serves pages for everything else, and only takes posts', async () => {
    const env = { ASSETS: assets };
    expect(await (await worker.fetch(new Request('https://logichuddle.com/about/'), env)).text()).toBe(
      'a page',
    );
    expect((await worker.fetch(new Request(url), env)).status).toBe(405);
  });
});
