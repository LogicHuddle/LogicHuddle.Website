export type Faq = { q: string; a: string };

export const brainFaq: Faq[] = [
  {
    q: 'How long until it works?',
    a: 'Week one we learn the problem. Week two we deploy one fix. A full rollout across teams usually takes four to eight weeks.',
  },
];

export const howFaq: Faq[] = [
  {
    q: 'What do the first two weeks cost?',
    a: "A fixed price, agreed before we start. If it doesn't help, you don't continue.",
  },
];

export const week = [
  { day: 'Week 1', title: 'Discovery', text: 'We learn the problem, the people, and the data around one fix.' },
  { day: 'Week 2', title: 'Build and deploy', text: 'We implement that fix and deploy it.' },
];

export const beliefs = [
  {
    n: '01', title: 'Start with the problem.',
    text: 'We begin with the work that slows you down, then pick the tool. Most problems need less AI than you think.',
  },
  {
    n: '02', title: 'Working software first.',
    text: 'Two weeks on your data tells you more than a month of slides. You judge what runs.',
  },
  {
    n: '03', title: 'People stay in charge.',
    text: 'AI does the routine work. Your team makes the calls that matter, and gets time back for them.',
  },
];
