export type Faq = { q: string; a: string };

export const brainFaq: Faq[] = [
  {
    q: 'How long until it works?',
    a: 'You see working answers in the first week. A full rollout across teams usually takes four to eight weeks.',
  },
];

export const howFaq: Faq[] = [
  {
    q: 'What does the first week cost?',
    a: "A fixed price, agreed before we start. If the prototype doesn't help, you don't continue.",
  },
];

export const week = [
  { day: 'Mon', title: 'Pick one problem', text: 'We choose the problem that costs you the most time.' },
  { day: 'Tue', title: 'Connect your data', text: 'Read-only access to the tools it touches.' },
  { day: 'Wed', title: 'First working version', text: 'Running on your real data, end to end.' },
  { day: 'Thu', title: 'Your team tests it', text: 'Your people use it. We fix what misses.' },
  { day: 'Fri', title: 'Demo and plan', text: 'You keep the prototype and get a plan for the rest.' },
];

export const beliefs = [
  {
    n: '01', title: 'Start with the problem.',
    text: 'We begin with the work that slows you down, then pick the tool. Most problems need less AI than you think.',
  },
  {
    n: '02', title: 'Working software first.',
    text: 'A week of building tells you more than a month of slides. You judge what runs on your data.',
  },
  {
    n: '03', title: 'People stay in charge.',
    text: 'AI does the routine work. Your team makes the calls that matter, and gets time back for them.',
  },
];
