import type { APIRoute, GetStaticPaths } from 'astro'
import { pages, site } from '../../data/site'
import { drawCard, jpegResponse } from '../../lib/og'

const cards = {
  home: { title: 'Your developer left. We’ll take it from here.', subtitle: site.description },
  about: { title: pages.about.title, subtitle: pages.about.description },
  projects: { title: pages.projects.title, subtitle: pages.projects.description },
}

export const getStaticPaths = (() =>
  Object.entries(cards).map(([page, card]) => ({ params: { page }, props: card }))) satisfies GetStaticPaths

export const GET: APIRoute<(typeof cards)['home']> = async ({ props }) => jpegResponse(await drawCard(props))
