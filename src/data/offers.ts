export type Offer = {
  n: string;
  kicker: string;
  name: string;
  chips: string[];
  text: string;
  fit: string;
};

export const offers: Offer[] = [
  {
    n: '01', kicker: '01 · Start here', name: 'One-week prototype',
    chips: ['Your data', '5 days', 'Working software'],
    text: 'Working software on one of your problems in five days, built on your own data.',
    fit: 'Good fit if you want proof before you commit',
  },
  {
    n: '02', kicker: '02 · One problem', name: 'Problem fixes',
    chips: ['Documents', 'Reporting', 'Support', 'Company brain'],
    text: 'A fixed-scope project for one problem, from prototype to production.',
    fit: 'Good fit if one problem costs you the most',
  },
  {
    n: '03', kicker: '03 · Closest', name: 'Embedded engineers',
    chips: ['In your team', 'Custom AI systems'],
    text: 'Our engineers join your team, learn your workflows and build AI systems around them.',
    fit: 'Good fit if you have no AI engineers in-house',
  },
  {
    n: '04', kicker: '04 · Alongside', name: 'Integration',
    chips: ['Your stack', 'Our process'],
    text: 'Your engineers keep building. We add AI products and our delivery process to your stack.',
    fit: 'Good fit if your engineers need to move faster',
  },
  {
    n: '05', kicker: '05 · One job', name: 'Ready-made tools',
    chips: ['Sales', 'Marketing', 'Operations'],
    text: 'Tools for one sales, marketing or operations job, built on open-source software.',
    fit: 'Good fit if one job needs automating now',
  },
];
