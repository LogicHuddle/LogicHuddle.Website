/** The five problems we solve, in the order they appear everywhere on the site. */
export interface Solution {
  /** Page address: /problems/<slug>/ */
  slug: string;
  /** What we call the fix. */
  name: string;
  /** The problem in a few words. */
  problem: string;
  /** The problem the way people say it at work. */
  quote: string;
  /** Heading and opening line of its page. */
  headline: string;
  text: string;
  /** One line about the fix, for the home page. */
  fix: string;
  /** An example of the work today, and after the fix. The last line of `today` also shows on /problems/. */
  today: { who: string; says: string }[];
  after: { title: string; text: string };
  /** "Which one sounds like you?" on the home page. */
  panel: { line: string; goesIn: string[]; result: string; note: string };
}

export const solutions: Solution[] = [
  {
    slug: 'company-brain',
    name: 'Company Brain',
    problem: 'Waiting for answers',
    quote: "Who still hasn't paid us?",
    headline: 'Stop waiting days for answers.',
    text: 'Ask in plain words. It looks through your files, email and Tally, and shows you where it found the answer.',
    fix: 'Finds the answer in your own files, and shows you where it was.',
    today: [
      { who: 'Accounts, Monday', says: 'Let me check and get back to you.' },
      { who: 'Accounts, Thursday', says: 'My sheet is from last week. Updating it now.' },
    ],
    after: { title: '3 customers owe you ₹84,500.', text: 'Found in Tally, email and call notes.' },
    panel: {
      line: "Ask Company Brain like you'd ask a colleague.",
      goesIn: ['Google Drive', 'Email', 'Tally', 'Meeting notes'],
      result: 'One answer',
      note: 'And where it was found',
    },
  },
  {
    slug: 'documents',
    name: 'Document Operations',
    problem: 'Typing all day',
    quote: 'I spend my whole day typing invoices.',
    headline: 'Stop typing bills by hand.',
    text: 'It reads each invoice, checks it against the order and enters it in Tally. You approve.',
    fix: 'Reads every bill and types it in for you, once you say yes.',
    today: [
      { who: 'Accounts', says: 'Is that a 1 or a 7?' },
      { who: 'Accounts', says: 'Which order is this bill for?' },
    ],
    after: { title: 'Northline Freight, ₹57,230.', text: 'Matched to order PO-7781 and entered.' },
    panel: {
      line: 'It reads the paper, so nobody has to type it.',
      goesIn: ['Invoices', 'Purchase orders', 'Contracts', 'Customer forms'],
      result: 'Entered in Tally',
      note: 'Once you say yes',
    },
  },
  {
    slug: 'operations',
    name: 'Agentic Workflows',
    problem: 'Chasing people',
    quote: "I'm always chasing someone.",
    headline: 'Stop chasing people.',
    text: 'AI helpers do the replies, reminders and reports that people wait on. A person still decides.',
    fix: 'AI helpers do the routine steps. A person approves anything with money, customers or risk.',
    today: [
      { who: 'Stores', says: 'Waiting for accounts to approve it.' },
      { who: 'Accounts', says: 'Nobody told me it was waiting.' },
    ],
    after: { title: 'One order needs your yes.', text: 'You get one message, and approve it.' },
    panel: {
      line: 'AI helpers do the steps people wait on.',
      goesIn: ['Support replies', 'Sales follow-ups', 'Weekly reports', 'New orders'],
      result: 'Done',
      note: 'Or waiting for your yes',
    },
  },
  {
    slug: 'old-software',
    name: 'Software Factory',
    problem: 'Stuck on old software',
    quote: 'Nobody wants to touch the old system.',
    headline: 'Get off the old system safely.',
    text: 'We move you off old, legacy software one part at a time. Your business keeps running the whole way.',
    fix: 'Moves you to new software one part at a time, while your business keeps running.',
    today: [
      { who: 'IT', says: 'I have to type it into both systems.' },
      { who: 'IT', says: "Please don't restart it." },
    ],
    after: { title: 'It opens on any laptop or phone.', text: 'Every change is tested first.' },
    panel: {
      line: 'We rebuild it piece by piece while you keep working.',
      goesIn: ['Old desktop programs', 'Billing systems', 'Files sent overnight', 'Servers in the office'],
      result: 'New software',
      note: 'Every piece tested first',
    },
  },
  {
    slug: 'your-people',
    name: 'AI Enablement',
    problem: 'AI nobody uses',
    quote: 'We pay for AI, but nobody really uses it.',
    headline: 'Get your team using AI.',
    text: 'Hands-on AI training inside your team. We find where AI saves each person time, and stay until it sticks.',
    fix: 'Teaches each person to use AI in their own job, so the tools get used.',
    today: [
      { who: 'Sales', says: 'I tried it once.' },
      { who: 'HR', says: "I don't know what to ask it." },
    ],
    after: { title: 'The reply is drafted.', text: 'You check it and send it.' },
    panel: {
      line: 'We show each person how, on their own work.',
      goesIn: ['Supplier emails', 'The weekly numbers', 'Notes after a call', 'Finding a document'],
      result: 'A first draft',
      note: 'Ready for them to check',
    },
  },
];

export const solutionUrl = (slug: string) => `/problems/${slug}/`;

export function solutionBySlug(slug: string): Solution {
  const found = solutions.find((s) => s.slug === slug);
  if (!found) throw new Error(`No solution called "${slug}"`);
  return found;
}
