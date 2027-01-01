export const site = {
  name: 'Epix Studios',
  description:
    'Epix Studios takes over web and mobile apps that have lost their developer or agency, then runs them for a fixed monthly fee.',
  email: 'hello@epixstudios.co.uk',
  legal: 'Epix Studios Limited. Registered in England and Wales, company number 08933101. Ashford, Kent.',
}

export const bookingLink = `mailto:${site.email}?subject=${encodeURIComponent('Book a call')}`

interface Link {
  label: string
  href: string
}

export const mainNav: Link[] = [
  { label: 'Run your app', href: '/#run-your-app' },
  { label: 'Cut your AWS bill', href: '/#cut-your-aws-bill' },
  { label: 'Agents for your team', href: '/#agents-for-your-team' },
  { label: 'Work', href: '/#work' },
  { label: 'About', href: '/about' },
]

export const footerNav: { title: string; links: Link[] }[] = [
  {
    title: 'Services',
    links: [
      { label: 'Run your app', href: '/#run-your-app' },
      { label: 'Cut your AWS bill', href: '/#cut-your-aws-bill' },
      { label: 'Agents for your team', href: '/#agents-for-your-team' },
    ],
  },
  {
    title: 'Studio',
    links: [
      { label: 'Work', href: '/#work' },
      { label: 'How we work', href: '/#how-we-work' },
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/#contact' },
    ],
  },
  {
    title: 'Also here',
    links: [
      { label: 'Our products', href: '/#our-products' },
      { label: 'Projects and notes', href: '/projects' },
    ],
  },
]
