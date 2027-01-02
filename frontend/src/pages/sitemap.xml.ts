import type { APIRoute } from 'astro'
import { getPosts, postPath } from '../lib/api'
import { latest } from '../lib/date'

export const prerender = false

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts()
  const pages: { path: string; modified?: Date | undefined }[] = [
    { path: '/' },
    { path: '/about' },
    { path: '/projects', modified: latest(posts.map(({ updated }) => updated)) },
    // Photo albums don't have a page of their own.
    ...posts.flatMap(({ type, slug, updated }) => (
      type === 'photos' ? [] : [{ path: postPath(type, slug), modified: new Date(updated) }]
    )),
  ]
  const urls = pages.map(({ path, modified }) =>
    `<url><loc>${new URL(path, site)}</loc>${modified ? `<lastmod>${modified.toISOString()}</lastmod>` : ''}</url>`,
  ).join('')
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } },
  )
}
