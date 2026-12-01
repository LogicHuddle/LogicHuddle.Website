export const EMAIL = 'hello@logichuddle.com';
export const MAILTO = `mailto:${EMAIL}?subject=One-week%20prototype`;

export type Capability = { n: string; name: string; short: string; text: string };
export type Layer = { key: string; name: string; sub: string; items: Capability[] };

export const layers: Layer[] = [
  {
    key: 'L1', name: 'Foundation', sub: 'The base every AI system stands on.',
    items: [
      { n: '01', name: 'Company Brain', short: 'Company Brain', text: 'One searchable source of truth for your docs, decisions and know-how.' },
      { n: '02', name: 'Integration Layer', short: 'Integration Layer', text: 'AI connected to your CRM, ERP, email and ticketing tools.' },
      { n: '03', name: 'Governance and Guardrails', short: 'Governance and Guardrails', text: 'Permissions, approvals, audit logs and cost control.' },
      { n: '04', name: 'Process Discovery', short: 'Process Discovery', text: 'Finding where time goes and what to automate first.' },
    ],
  },
  {
    key: 'L2', name: 'AI Engines', sub: 'Agents that do real work.',
    items: [
      { n: '05', name: 'Lead Generation', short: 'Lead Generation', text: 'Finding and qualifying the right prospects automatically.' },
      { n: '06', name: 'Sales Automation', short: 'Sales Automation', text: 'Outreach, CRM hygiene, and proposals and RFPs drafted for you.' },
      { n: '07', name: 'Customer Support AI', short: 'Customer Support AI', text: 'Ticket triage, auto-resolution and voice agents.' },
      { n: '08', name: 'Software Factory', short: 'Software Factory', text: 'AI-assisted building, testing and shipping of software.' },
      { n: '09', name: 'Back-Office Automation', short: 'Back-Office Automation', text: 'Invoices, contracts, KYC and reconciliation, handled.' },
      { n: '10', name: 'Data and Analytics Agent', short: 'Data and Analytics Agent', text: 'Ask questions in plain English and get answers from your data.' },
      { n: '11', name: 'Content Engine', short: 'Content Engine', text: 'Marketing content, SEO and repurposing at scale.' },
      { n: '12', name: 'Recruiting and HR Automation', short: 'Recruiting and HR', text: 'Screening, scheduling, onboarding and an internal helpdesk.' },
      { n: '13', name: 'Ops and Incident Response', short: 'Ops and Incident Response', text: 'Monitoring alerts, first-pass diagnosis and runbooks.' },
      { n: '14', name: 'Meeting-to-Action', short: 'Meeting-to-Action', text: 'Calls turned into notes, tasks and follow-ups automatically.' },
      { n: '15', name: 'AI Chief of Staff', short: 'AI Chief of Staff', text: 'Priorities, briefings and follow-through for leadership.' },
      { n: '16', name: 'Custom AI Agents', short: 'Custom AI Agents', text: 'Purpose-built agents for workflows unique to your business.' },
    ],
  },
  {
    key: 'L3', name: 'Quality and Feedback', sub: 'Keeps AI accurate and accountable.',
    items: [
      { n: '17', name: 'Eval Loops', short: 'Eval Loops', text: 'Continuous testing so AI output stays accurate.' },
      { n: '18', name: 'Observability', short: 'Observability', text: 'Full visibility into what your AI did and why.' },
    ],
  },
  {
    key: 'L4', name: 'Adoption', sub: 'Gets your people using it.',
    items: [
      { n: '19', name: 'AI Enablement', short: 'AI Enablement', text: 'Training, shared prompt libraries and AI champions across teams.' },
      { n: '20', name: 'SOP Capture', short: 'SOP Capture', text: 'Expert know-how turned into playbooks that people and agents can follow.' },
    ],
  },
];

const all = Object.fromEntries(layers.flatMap((l) => l.items.map((c) => [c.name, { ...c, layer: l.name }])));

export const teams = [
  { team: 'Sales', caps: ['Lead Generation', 'Sales Automation', 'Meeting-to-Action', 'Content Engine'], first: 'A qualified list of prospects for your ideal customer, scored for fit.' },
  { team: 'Support', caps: ['Customer Support AI', 'Company Brain', 'Eval Loops', 'Observability'], first: "A triage agent run on last month's tickets, so you see what it would have solved." },
  { team: 'Finance', caps: ['Back-Office Automation', 'Data and Analytics Agent', 'Governance and Guardrails'], first: 'Supplier invoices read and matched against purchase orders.' },
  { team: 'Operations', caps: ['Process Discovery', 'Ops and Incident Response', 'SOP Capture', 'Integration Layer'], first: 'A map of where time goes in one process, and the first step automated.' },
  { team: 'Leadership', caps: ['AI Chief of Staff', 'Data and Analytics Agent', 'Meeting-to-Action', 'AI Enablement'], first: 'A weekly briefing built from the tools your teams already use.' },
  { team: 'HR', caps: ['Recruiting and HR Automation', 'Company Brain', 'SOP Capture'], first: 'An internal helpdesk that answers policy questions from your handbook.' },
  { team: 'Engineering', caps: ['Software Factory', 'Custom AI Agents', 'Eval Loops', 'Observability'], first: 'One real feature built, tested and shipped with our software factory.' },
].map((t) => ({ ...t, caps: t.caps.map((c) => all[c]) }));

export const ways = [
  { n: '01', tag: 'Closest', name: 'Embedded engineers', text: 'Our engineers sit with your team, learn your workflows and ship custom AI systems in months, not years.', fit: 'No AI engineers in-house' },
  { n: '02', tag: 'Alongside', name: 'Integration', text: 'Already have a tech team? We plug proven AI products and our delivery process straight into your stack.', fit: 'Engineers who need to move faster' },
  { n: '03', tag: 'One job', name: 'Ready-made tools', text: 'Focused tools for sales, marketing and operations, built on open-source foundations and ready to deploy.', fit: 'One job needs automating now' },
];

export const steps = [
  { when: 'Week one', name: 'A working prototype in one week', text: 'We build a real slice of your idea, so you judge working software, not slides.' },
  { when: 'The next few weeks', name: 'A fixed-scope sprint', text: 'If it works for you, we take it to production with a clear scope and a clear price.' },
  { when: 'Three to six months', name: 'A monthly retainer', text: 'We stay with your team, improving and extending what we built.' },
];

export const sectors = [
  { name: 'Logistics', text: 'Delivery notes matched to invoices, proof of delivery checked, customers told where their order is.' },
  { name: 'Building management', text: 'Repair requests sorted and assigned, services scheduled, residents kept informed.' },
  { name: 'CA and professional firms', text: 'GST invoices reconciled, statements ticked, client questions drafted for your review.' },
  { name: 'Startups', text: 'Senior AI engineers in your team without the months of hiring.' },
];
