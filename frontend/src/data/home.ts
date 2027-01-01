/**
 * The homepage's copy, from the Night shift design. Before this goes live, confirm:
 * - the prices and the notice period, which are suggestions
 * - the hello@ address in site.ts
 * - permission to name each client
 * - `hoop.bill.after`, a projection until a full month has been billed
 */
export const inOurCare = [
  { name: 'hoop.co.uk', href: 'https://hoop.co.uk', note: 'client, since 2021' },
  { name: 'audioaudit.io', href: 'https://audioaudit.io', note: 'our product' },
  { name: 'punchtrack.com', href: 'https://punchtrack.com', note: 'our product' },
  { name: 'photonix.org', href: 'https://photonix.org', note: 'open source' },
]

export const clients = ['Hoop', 'Genomics England', 'Tandem Bank', 'IFS', 'UK Government', 'ihateironing', 'Xperta', 'onefinestay']

export const takeOver = {
  title: 'Take over and run',
  text: 'We take on the app your developer or agency left behind and keep it running and secure, with new features each month. One point of contact, one monthly fee.',
  included: [
    'Security updates and upgrades',
    'Monitoring and urgent fixes',
    'Hosting and deploys',
    'App store releases',
    'Small features every month',
    'A plain monthly report',
  ],
  price: '£1,500',
  terms: 'a month including VAT, 30 days’ notice',
}

interface Project {
  id: string
  title: string
  text: string
  price: string
  note?: string
  action: string
}

export const projects: Project[] = [
  {
    id: 'cut-your-aws-bill',
    title: 'Cut your AWS bill',
    text: 'A fixed-price project. We read the bill, rebuild what’s oversized and hand back the same system for less. Hoop’s is projected to fall by about 90%.',
    price: 'From £3,000 including VAT',
    note: 'For bills from around £1,000 a month',
    action: 'Ask about your AWS bill',
  },
  {
    id: 'agents-for-your-team',
    title: 'Agents for your team',
    text: 'We set up the delivery pipeline we use ourselves, inside your team. A ticket goes in. A planned, reviewed and tested pull request comes out.',
    price: 'Fixed price per pipeline',
    note: 'Built for IFS and in UK Government',
    action: 'Ask about agents for your team',
  },
]

export const steps = [
  {
    title: 'Audit',
    fact: 'Two weeks, fixed price',
    text: 'We get the app running on our machines, read the code and write up what you own: what works, what’s at risk and what it will cost to keep.',
  },
  {
    title: 'Handover',
    fact: 'Everything in your name',
    text: 'Domains, servers, app store listings and code move into accounts you control. Nothing depends on one person again.',
  },
  {
    title: 'Run',
    fact: 'Every month',
    text: 'We watch it, patch it, fix what breaks and send a plain report of what changed and what’s coming.',
  },
  {
    title: 'Improve',
    fact: 'When you’re ready',
    text: 'The list of things you’ve wanted for years starts moving again, a few changes a month inside the same fee.',
  },
]

interface Quote {
  text: string
  source: string
}

export const hoop = {
  href: 'https://hoop.co.uk',
  title: 'Hoop: rescued in 2021, still running',
  text: 'Hoop helps families find things to do with their children. When its new owner restarted it, the old backend wouldn’t boot and the outsourced team was leaving. We got it running, rebuilt the mobile app and website, and have run all of it since.',
  // Shown once there is a real, approved quote.
  quote: undefined as Quote | undefined,
  // Dollars a month, including VAT.
  bill: { before: 1162, after: 118 },
  facts: [
    { figure: '1M+', label: 'family downloads' },
    { figure: '13', label: 'separate microservices, run as one' },
    { figure: '2021', label: 'in our care since' },
  ],
}

export const stations = [
  { title: 'Ticket', text: 'You ask, in plain English' },
  { title: 'Plan', text: 'An AI agent plans\u00a0it.\nReal decisions come\u00a0to\u00a0us' },
  { title: 'Build', text: 'AI agents write the change' },
  { title: 'Review', text: 'A separate AI agent reads every line' },
  { title: 'Test', text: 'Tried out in a real browser' },
  { title: 'Gate', text: 'The full test suite has to pass' },
  { title: 'Release', text: 'It goes live and is checked again' },
]

/** Newest first. */
export const work = [
  { client: 'IFS', text: 'An AI-first integration product, and the AI agent pipeline that built it', years: '2026' },
  { client: 'UK Government', text: 'Internal AI tools, search over documents and coding assistants', years: '2025 to 2026' },
  { client: 'Genomics England', text: 'Case tracking for the newborn Generation Study', years: '2024 to 2025' },
  { client: 'ihateironing', text: 'Took over the whole technical operation of a booking platform', years: '2020 to 2021' },
  { client: 'Xperta', text: 'Took over a legal marketplace from its agency', years: '2020 to 2021' },
  { client: 'Tandem Bank', text: 'Machine-learning models taken from prototype to production', years: '2018 to 2019' },
  { client: 'onefinestay', text: 'Payments, operations tools and mobile app APIs for holiday lets', years: '2012 to 2014' },
]

export const products = [
  { name: 'Audio Audit', href: 'https://audioaudit.io', text: 'Automated quality checks for podcasts' },
  { name: 'Punch Track', href: 'https://punchtrack.com', text: 'Audiobook recording in the browser' },
  { name: 'Photonix', href: 'https://photonix.org', text: 'Open-source photo manager' },
]
