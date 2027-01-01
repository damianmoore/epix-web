/**
 * The homepage's copy, from the Night shift design. Before this goes live, confirm:
 * - the price of an AWS project and the notice period, which are suggestions
 * - the hello@ address in site.ts
 * - `hoop.bill.after`, a projection until a full month has been billed
 */
/** Why people come to us. The headline reads “Your developer left. We’ll take it from here.” */
export const reasons = [
  { noun: 'developer', verb: 'left.' },
  { noun: 'agency', verb: 'closed.' },
  { noun: 'prototype', verb: 'took off.' },
] as const

export const inOurCare = [
  { name: 'hoop.co.uk', href: 'https://hoop.co.uk', note: 'client, since 2021' },
  { name: 'audioaudit.io', href: 'https://audioaudit.io', note: 'our product' },
  { name: 'punchtrack.com', href: 'https://punchtrack.com', note: 'our product' },
  { name: 'photonix.org', href: 'https://photonix.org', note: 'open source' },
]

export const clients = ['UK Government', 'Genomics England', 'Tandem Bank', 'IFS', 'onefinestay', 'Hoop', 'ihateironing', 'Xperta']

export const takeOver = {
  title: 'Take over and run',
  text: 'We take on the app your developer or agency left behind, or the prototype you built with AI. We audit it, fix the urgent risks, then run it and add small features every month.',
  included: [
    'Security updates and upgrades',
    'Monitoring and urgent fixes',
    'Hosting and website releases',
    'App store releases',
    'Small features every month',
    'A monthly report in plain English',
  ],
  price: '£1,500',
  terms: 'a month, 30 days’ notice. Starts with a £1,500 audit. Prices include VAT.',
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
    text: 'We find what you’re overpaying for, rebuild it and hand back the same app with a smaller bill. Hoop’s fell by about 90%. We work with Google Cloud too.',
    price: 'From £3,000 including VAT',
    note: 'For bills from around £1,000 a month',
    action: 'Ask about your AWS bill',
  },
  {
    id: 'automate-the-busywork',
    title: 'Automate the busywork',
    text: 'Show us the jobs that eat up your team’s week. We’ll tell you which ones are worth automating, then build it into the tools you already use. For IFS we built an agentic data connector. For the UK Government we built tools for AI assistants and search across internal documents.',
    price: 'Fixed price or day rate',
    action: 'Ask about automating the busywork',
  },
]

export const steps = [
  {
    title: 'Call',
    fact: '30 minutes, free',
    text: 'Tell us what you have and what’s worrying you. We’ll say whether we can take it on and give you a rough idea of the cost.',
  },
  {
    title: 'Audit',
    fact: 'Two weeks, £1,500 including VAT',
    text: 'We get your app running on our machines and read the code. Then we write up what works, what’s at risk and what it will cost to run. The report is yours to keep, even if you stop there.',
  },
  {
    title: 'Make it safe',
    fact: 'Quoted after the audit',
    text: 'We move your domains, servers, code and app store listings into accounts in your name. Then we fix the urgent risks we found, at a price you’ve agreed.',
  },
  {
    title: 'Run and improve',
    fact: 'From £1,500 a month including VAT',
    text: 'We keep your app online and up to date, fix what breaks and add small features. Each month you get a short report on what changed and what’s next.',
  },
]

interface Quote {
  text: string
  source: string
}

export const hoop = {
  href: 'https://hoop.co.uk',
  title: 'Hoop: rescued in 2021, still running',
  text: 'Hoop helps families find things to do with their children. When a new owner restarted it, the old backend wouldn’t start and the outsourced team was on its way out. We got it running again, rebuilt the mobile app and website, and have run it ever since.',
  // Shown once there is a real, approved quote.
  quote: undefined as Quote | undefined,
  // Dollars a month, including VAT.
  bill: { before: 1162, after: 118 },
  facts: [
    { figure: '1M+', label: 'family downloads' },
    { figure: '100k+', label: 'activities listed' },
    { figure: '90%', label: 'off its AWS bill' },
  ],
}

export const stations = [
  { title: 'Request', text: 'You ask, in plain English' },
  { title: 'Plan', text: 'An AI agent writes the\u00a0plan.\nWe make the big\u00a0decisions' },
  { title: 'Build', text: 'AI agents write the change' },
  { title: 'Review', text: 'A separate AI agent reads every line' },
  { title: 'Test', text: 'Tried out in a real browser' },
  { title: 'Check', text: 'Every automated test has to pass' },
  { title: 'Release', text: 'We approve it, then it goes live' },
]

/** Newest first. */
export const work = [
  { client: 'IFS', text: 'An agentic data connector that links different ERP systems together', years: '2026' },
  { client: 'UK Government', text: 'AI tools for staff, including document search and coding assistants', years: '2025 to 2026' },
  { client: 'Genomics England', text: 'Case tracking for a national study testing newborns for over 200 rare conditions', years: '2024 to 2025' },
  { client: 'ihateironing', text: 'Took over all the technology for a dry-cleaning booking service in the UK and New York', years: '2020 to 2021' },
  { client: 'Xperta', text: 'Took over a legal marketplace from its agency, then kept building it', years: '2020 to 2021' },
  { client: 'Tandem Bank', text: 'Took spending and fraud prediction models from prototype to live use', years: '2018 to 2019' },
  { client: 'onefinestay', text: 'Payments, booking and mobile app services for a luxury home rental company', years: '2012 to 2014' },
]

export const products = [
  { name: 'Audio Audit', href: 'https://audioaudit.io', text: 'Automated quality checks for podcasts' },
  { name: 'Punch Track', href: 'https://punchtrack.com', text: 'Audiobook recording in the browser' },
  { name: 'Photonix', href: 'https://photonix.org', text: 'Open-source photo manager' },
]
