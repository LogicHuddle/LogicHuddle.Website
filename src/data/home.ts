import { problems } from './problems';

const hrefForFix = (fix: string) => problems.find((p) => p.fix === fix)?.href ?? '/contact';

export const heroProblems = [
  { tag: 'Back office', text: 'Invoices, POs and forms are still typed in by hand.', fix: 'Document automation', href: hrefForFix('Document automation') },
  { tag: 'Reporting', text: 'Someone builds the same report by hand every week.', fix: 'Automated reporting', href: hrefForFix('Automated reporting') },
  { tag: 'Support', text: 'Support answers the same questions all day.', fix: 'AI support agents', href: hrefForFix('AI support agents') },
  { tag: 'Legacy', text: 'Our core system runs on an old stack nobody wants to touch.', fix: 'Modernize legacy software', href: hrefForFix('Modernize legacy software') },
  { tag: 'Sales', text: 'Leads go cold because follow-ups slip.', fix: 'Sales and lead automation', href: hrefForFix('Sales and lead automation') },
  { tag: 'Leadership', text: 'Leadership waits days for answers buried in docs.', fix: 'A company brain', href: hrefForFix('A company brain') },
];

export const agentDone = [
  { title: 'Invoice INV-2041', text: 'Matched to PO-7781 and posted to Tally' },
  { title: 'Weekly sales report', text: 'Sent to leadership, Monday 8:00 AM' },
  { title: 'Ticket #4471', text: 'Answered on WhatsApp, policy cited' },
  { title: 'Lead: Northline Freight', text: 'Follow-up drafted for your review' },
  { title: 'Billing module', text: 'Moved to the new stack, tests passing' },
  { title: '"What did we agree with Northline?"', text: 'Answered from 3 documents' },
];

export const moves = [
  { from: 'Desktop forms, 2009', to: 'Web app' },
  { from: 'Stored procedures', to: 'API services' },
  { from: 'Nightly FTP jobs', to: 'Event queue' },
  { from: 'One on-site server', to: 'Cloud database' },
];

export const brainSources = [
  { n: '1', title: 'Supply contract.pdf', text: 'Clause 7.2: fuel surcharge capped at 4%', top: '110px', left: '40px' },
  { n: '2', title: 'Email thread, Mar', text: '"Agreed, 4% cap from April"', top: '300px', left: '0px' },
  { n: '3', title: 'Review meeting notes', text: 'Approved in the March review', top: '490px', left: '60px' },
];

export const flowSteps = [
  { n: '01', name: 'Order in' },
  { n: '02', name: 'Check stock' },
  { n: '03', name: 'Approve' },
  { n: '04', name: 'Invoice' },
  { n: '05', name: 'Dispatch' },
];

export const howBoxes = [
  { k: 'g1', tag: 'Week one', title: 'A working prototype', text: 'We build a real slice of the fix on your own data, so you judge working software first.' },
  { k: 'g2', tag: 'The next few weeks', title: 'A fixed-scope sprint', text: 'If it works for you, we take it to production and we agree the scope and the price on the call.' },
  { k: 'g3', tag: 'Three to six months', title: 'A monthly retainer', text: 'We stay with your team, add the next problem and keep everything accurate.' },
  { k: 'g4', tag: 'All along', title: 'Your people, working differently', text: "We find where AI fits into each person's work and train your team as it grows." },
];

export const stackBlurbs = [
  { name: 'Foundation', text: 'Your data, tools and rules, connected.' },
  { name: 'AI Engines', text: 'Agents that each do one job, built on the foundation.' },
  { name: 'Quality and Feedback', text: 'Tests and monitoring that keep every agent accurate.' },
  { name: 'Adoption', text: 'Training and playbooks so your people use what we build.' },
];
