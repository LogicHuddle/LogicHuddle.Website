export type Service = { n: string; name: string; text: string };
export type Layer = { id: string; code: string; name: string; summary: string; items: Service[] };

export const layers: Layer[] = [
  {
    id: 'foundation', code: 'L1', name: 'Foundation',
    summary: 'Your data, tools and rules, connected. Everything else runs on this.',
    items: [
      { n: '01', name: 'Company Brain', text: 'One searchable source of truth for your docs, decisions and know-how.' },
      { n: '02', name: 'Integration Layer', text: 'AI connected to your CRM, ERP, email and ticketing tools.' },
      { n: '03', name: 'Governance & Guardrails', text: 'Permissions, approvals, audit logs and cost control.' },
      { n: '04', name: 'Process Discovery', text: 'Finding where time goes and what to automate first.' },
    ],
  },
  {
    id: 'engines', code: 'L2', name: 'AI Engines',
    summary: 'Agents that each do one job well, on top of the foundation.',
    items: [
      { n: '05', name: 'Lead Generation', text: 'Finding and qualifying the right prospects automatically.' },
      { n: '06', name: 'Sales Automation', text: 'Outreach, CRM hygiene, and proposals and RFPs drafted for you.' },
      { n: '07', name: 'Customer Support AI', text: 'Ticket triage, auto-resolution and voice agents.' },
      { n: '08', name: 'Software Factory', text: 'AI-assisted building, testing and shipping of software.' },
      { n: '09', name: 'Back-Office Automation', text: 'Invoices, contracts, KYC and reconciliation, handled.' },
      { n: '10', name: 'Data & Analytics Agent', text: 'Ask questions in plain English and get answers from your data.' },
      { n: '11', name: 'Content Engine', text: 'Marketing content, SEO and repurposing at scale.' },
      { n: '12', name: 'Recruiting & HR Automation', text: 'Screening, scheduling, onboarding and an internal helpdesk.' },
      { n: '13', name: 'Ops & Incident Response', text: 'Monitoring alerts, first-pass diagnosis and runbooks.' },
      { n: '14', name: 'Meeting-to-Action', text: 'Calls turned into notes, tasks and follow-ups automatically.' },
      { n: '15', name: 'AI Chief of Staff', text: 'Priorities, briefings and follow-through for leadership.' },
      { n: '16', name: 'Custom AI Agents', text: 'Purpose-built agents for workflows unique to your business.' },
    ],
  },
  {
    id: 'quality', code: 'L3', name: 'Quality & Feedback',
    summary: 'Tests and monitoring that keep every agent accurate after launch.',
    items: [
      { n: '17', name: 'Eval Loops', text: 'Continuous testing so AI output stays accurate.' },
      { n: '18', name: 'Observability', text: 'Full visibility into what your AI did and why.' },
    ],
  },
  {
    id: 'adoption', code: 'L4', name: 'Adoption',
    summary: 'Training and playbooks so your people use what we build.',
    items: [
      { n: '19', name: 'AI Enablement', text: 'Training, shared prompt libraries and AI champions across teams.' },
      { n: '20', name: 'SOP Capture', text: 'Expert know-how turned into playbooks that people and agents can follow.' },
    ],
  },
];
