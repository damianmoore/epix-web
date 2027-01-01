import type { APIRoute } from 'astro'
import { getPosts } from '../lib/api'

export const prerender = false

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts()
  const paths = [
    '/',
    '/about',
    '/projects',
    ...posts.filter(({ type }) => type !== 'photos').map(({ type, slug }) => `/${type}/${encodeURIComponent(slug)}`),
  ]
  const urls = paths.map((path) => `<url><loc>${new URL(path, site)}</loc></url>`).join('')
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } },
  )
}
