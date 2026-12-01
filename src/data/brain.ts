export const thread = [
  { who: 'MD', name: 'You', when: 'Mon 9:12', text: 'Do we have the final rate card we agreed with Northline?' },
  { who: 'FN', name: 'Finance', when: 'Tue 4:40', text: 'Checking. I think sales has the last version.' },
  { who: 'SL', name: 'Sales', when: 'Wed 11:05', text: 'Asked Ravi, he is travelling till Friday.' },
  { who: 'OP', name: 'Ops', when: 'Thu 6:20', text: 'Found one in Drive from March. Not sure it is final.' },
];

export const familiar = [
  'The same questions get asked every month.',
  'Two people hold the context, and they are always busy.',
  'Leaders decide on old numbers because the new ones take days.',
];

export const brainSteps = [
  {
    n: 'Step 1', title: 'Connect your sources',
    text: 'Drive, email, Tally, your CRM and meeting notes. We start with the two that hold the most answers.',
    chips: ['Google Drive', 'Email', 'Tally', 'Meeting notes', 'CRM'],
  },
  {
    n: 'Step 2', title: 'Read and index',
    text: 'Every document is read, split and kept up to date as files change.',
    chips: [],
  },
  {
    n: 'Step 3', title: 'Keep access the same',
    text: 'People only get answers from files they can already open.',
    chips: ['Board minutes · Leaders', 'Rate cards · Sales, finance', 'Salary sheet · Hidden'],
  },
  {
    n: 'Step 4', title: 'Ask in plain words',
    text: 'On the web, in Slack or Teams. Each answer links back to the exact page it came from.',
    chips: [],
  },
];

export const brainWeek = [
  { day: 'Mon', title: 'Pick the questions', text: 'We list the ten questions your leaders ask most.' },
  { day: 'Tue', title: 'Connect two sources', text: 'Usually Drive and email, with your access rules.' },
  { day: 'Wed', title: 'First answers', text: 'The brain answers your ten questions with sources.' },
  { day: 'Thu', title: 'Your team tests it', text: 'Leaders ask real questions. We fix what misses.' },
  { day: 'Fri', title: 'Demo and plan', text: 'You keep the prototype and get a plan for the rest.' },
];

export const outcomes = [
  { title: 'Answers with sources', text: 'Every answer links to the page it came from, so leaders can check it in one click.' },
  { title: 'Your access rules', text: "The brain follows the permissions you already have. Nobody sees a file they couldn't open before." },
  { title: 'Your cloud or ours', text: 'Run it in your own cloud account, or let us host it. Your data is never used to train models.' },
];

export const brainAsk = {
  q: 'What is our refund policy for bulk orders?',
  a: 'Full refund within 15 days, approved in the June review.',
};
