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
    n: '01', kicker: 'Start here', name: 'Two-week start',
    chips: ['Your data', '2 weeks', 'One problem live'],
    text: 'Week one we learn the problem. Week two we build and deploy one fix on your own data.',
    fit: 'Good fit if you want proof before you commit',
  },
  {
    n: '02', kicker: 'One problem', name: 'Problem fixes',
    chips: ['Documents', 'Reporting', 'Support', 'Company brain'],
    text: 'A fixed-scope project for one problem, from prototype to production.',
    fit: 'Good fit if one problem costs you the most',
  },
  {
    n: '03', kicker: 'Closest', name: 'Embedded engineers',
    chips: ['In your team', 'Custom AI systems'],
    text: 'Our engineers join your team, learn your workflows and build AI systems around them.',
    fit: 'Good fit if you have no AI engineers in-house',
  },
  {
    n: '04', kicker: 'Alongside', name: 'Integration',
    chips: ['Your stack', 'Our process'],
    text: 'Your engineers keep building. We add AI products and our delivery process to your stack.',
    fit: 'Good fit if your engineers need to move faster',
  },
  {
    n: '05', kicker: 'One job', name: 'Ready-made tools',
    chips: ['Sales', 'Marketing', 'Operations'],
    text: 'We automate one job inside the system you already run.',
    fit: 'Good fit if one job needs automating now',
  },
];
