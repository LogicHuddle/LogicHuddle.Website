/** The Contact page: people tap answers and the site writes the email for them. */
export const teamSizes = ['Just me', '2 to 10', '11 to 50', 'More than 50'];
export const callTimes = ['This week', 'Next week', 'No call, just email me'];
export const somethingElse = 'Something else';

export interface Enquiry {
  problems: string[];
  team?: string;
  call?: string;
  email?: string;
}

/** The email in the visitor's own voice. It reads properly however little they picked. */
export function writeEmail({ problems, team, call, email }: Enquiry): string {
  const said = problems.filter((p) => p !== somethingElse).map((p) => `- "${p}"`);
  if (problems.includes(somethingElse))
    said.push(said.length ? '- And something else' : '- Something not on your list');
  const parts = [
    'Hi LogicHuddle,',
    said.length
      ? `This is what's slowing us down:\n${said.join('\n')}`
      : "I'd like to talk about what's slowing us down.",
  ];
  const last = [];
  if (team)
    last.push(team === teamSizes[0] ? "It's just me for now." : `We are ${team.toLowerCase()} people.`);
  if (call === callTimes[2]) last.push('Please reply by email, no call needed.');
  else if (call) last.push(`Could we talk ${call.toLowerCase()}?`);
  if (last.length) parts.push(last.join('\n'));
  parts.push(email ? `Reply to me at ${email}.` : 'Thanks');
  return parts.join('\n\n');
}

export const subject = 'A two-week start';

/** Opens the written email in the visitor's own app, for when the site can't send it. */
export function mailLink(to: string, body: string) {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
}

const looksLikeEmail = /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]{2,}$/;

/** Reads a sent form. Only answers we offer are accepted, so nobody can send their own text through it. */
export function readEnquiry(form: FormData, quotes: string[]): Enquiry | null {
  const one = (k: string, allowed: string[]) => allowed.find((a) => a === form.get(k));
  const email = String(form.get('email') ?? '').trim();
  if (email.length > 200 || !looksLikeEmail.test(email)) return null;
  const allowed = [...quotes, somethingElse];
  return {
    email,
    problems: allowed.filter((q) => form.getAll('problem').includes(q)),
    team: one('team', teamSizes),
    call: one('call', callTimes),
  };
}
