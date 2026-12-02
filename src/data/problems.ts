export type Problem = {
  n: string;
  slug: string;
  group: string;
  title: string;
  fix: string;
  lede: string;
  href: string;
};

const generic = 'We start with this problem and show you working software in a week.';

const rows: Omit<Problem, 'href'>[] = [
  {
    n: '01', slug: 'old-software', group: 'Systems',
    title: 'Our core system runs on an old stack.',
    fix: 'Modernize legacy software',
    lede: 'We move your software to a modern stack one module at a time and upgrade it as we go. Your business keeps running the whole way.',
  },
  {
    n: '02', slug: 'company-brain', group: 'People',
    title: 'Leadership waits days for answers.',
    fix: 'A company brain',
    lede: 'We build one knowledge base from your documents, data and conversations. Leaders ask in plain words and get an answer with its sources.',
  },
  {
    n: '03', slug: 'operations', group: 'The work',
    title: 'Work stalls between teams.',
    fix: 'Smoother operations',
    lede: 'We map how work moves through your business, redesign the slow parts and put agents on the repetitive handoffs. Operations run with less chasing.',
  },
  {
    n: '04', slug: 'documents', group: 'The work',
    title: 'Invoices and forms typed by hand.',
    fix: 'Document automation',
    lede: generic,
  },
  {
    n: '05', slug: 'reporting', group: 'The work',
    title: 'The same report, built by hand every week.',
    fix: 'Automated reporting',
    lede: generic,
  },
  {
    n: '06', slug: 'support', group: 'The work',
    title: 'Support answers the same questions all day.',
    fix: 'AI support agents',
    lede: generic,
  },
  {
    n: '07', slug: 'sales', group: 'The work',
    title: 'Leads go cold because follow-ups slip.',
    fix: 'Sales and lead automation',
    lede: generic,
  },
  {
    n: '08', slug: 'ai-quality', group: 'Getting started',
    title: 'Our AI feature gives a different answer every time.',
    fix: 'Reliable AI features',
    lede: generic,
  },
  {
    n: '09', slug: 'your-people', group: 'People',
    title: 'We bought AI tools, but the work looks the same.',
    fix: 'Your people, working differently',
    lede: 'AI changes how work gets done, and how products and systems get built. We work inside your team so they change with it, and spend their time on the work that matters.',
  },
  {
    n: '10', slug: 'engineering', group: 'Systems',
    title: 'Engineers spend days on boilerplate.',
    fix: 'Autonomous software development',
    lede: generic,
  },
  {
    n: '11', slug: 'getting-started', group: 'Getting started',
    title: 'We know we need AI, not where it pays off.',
    fix: 'AI readiness audit',
    lede: generic,
  },
];

const pageSlugs = new Set(['old-software', 'company-brain', 'operations', 'your-people']);

export const problems: Problem[] = rows.map((p) => ({
  ...p,
  href: pageSlugs.has(p.slug)
    ? `/problems/${p.slug}`
    : `/contact?problem=${encodeURIComponent(p.title)}`,
}));

export function problemBySlug(slug: string): Problem | undefined {
  return problems.find((p) => p.slug === slug);
}
