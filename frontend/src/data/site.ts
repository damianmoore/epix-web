export const site = {
  name: 'Epix Studios',
  description:
    'Epix Studios takes over web and mobile apps that have lost their developer or agency, then runs them for a fixed monthly fee.',
  email: 'hello@epixstudios.co.uk',
  legal: 'Epix Studios Limited. Registered in England and Wales, company number 08933101. Ashford, Kent.',
}

/** The RSS feed of projects and blog posts. */
export const feedPath = '/projects/feed.xml'

/** Used by the pages themselves and by their share images. */
export const pages = {
  about: {
    title: 'About',
    description: 'Damian Moore runs Epix Studios. Key skills, work history since 2008, interests and education.',
  },
  projects: {
    title: 'Projects and notes',
    description: 'Side projects, experiments and notes by Damian Moore, going back to 2008.',
  },
}

export const bookingLink = `mailto:${site.email}?subject=${encodeURIComponent('Book a call')}`

interface Link {
  label: string
  href: string
}

export const mainNav: Link[] = [
  { label: 'Take over and run', href: '/#run-your-app' },
  { label: 'Cut your AWS bill', href: '/#cut-your-aws-bill' },
  { label: 'Agents for your team', href: '/#agents-for-your-team' },
  { label: 'Work', href: '/#work' },
  { label: 'About', href: '/about' },
]

export const footerNav: { title: string; links: Link[] }[] = [
  {
    title: 'Services',
    links: [
      { label: 'Take over and run', href: '/#run-your-app' },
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
  {
    title: 'Elsewhere',
    links: [
      { label: 'GitHub', href: 'https://github.com/damianmoore' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/damian-moore-48272923/' },
    ],
  },
]
