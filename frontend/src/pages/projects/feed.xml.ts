import type { APIRoute } from 'astro'
import { feedPath, pages, site as studio } from '../../data/site'
import { getPost, getPosts } from '../../lib/api'
import { latest } from '../../lib/date'
import { curlyQuotes, describePost } from '../../lib/markdown'

export const prerender = false

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }
const escape = (text: string) => text.replace(/[&<>"']/g, (character) => ENTITIES[character] ?? character)
/** RSS dates look like "Tue, 17 Mar 2026 10:05:12 GMT". */
const rssDate = (date: Date) => date.toUTCString()

export const GET: APIRoute = async ({ site }) => {
  // Photo albums don't have a page of their own.
  const posts = (await getPosts()).flatMap((post) => (post.type === 'photos' ? [] : [{ ...post, type: post.type }]))
  const items = await Promise.all(posts.map(async ({ type, slug, name, summary, created }) => {
    // The same summary as the page's own description. The list's one runs headings and links together.
    const post = await getPost(type, slug)
    const description = (post && describePost(post.content)) ?? summary ?? ''
    const url = escape(new URL(`/${type}/${encodeURIComponent(slug)}`, site).href)
    // Readers treat descriptions as HTML, so text is escaped once for HTML and again for XML.
    return `<item><title>${escape(curlyQuotes(name))}</title><link>${url}</link><guid isPermaLink="true">${url}</guid>`
      + `<pubDate>${rssDate(new Date(created))}</pubDate><dc:creator>Damian Moore</dc:creator>`
      + `<description>${escape(escape(description))}</description></item>`
  }))
  const changed = latest(posts.map(({ updated }) => updated))

  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>'
    + '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>'
    + `<title>${escape(`${studio.name}: ${pages.projects.title}`)}</title>`
    + `<link>${new URL('/projects', site)}</link>`
    + `<atom:link href="${new URL(feedPath, site)}" rel="self" type="application/rss+xml"/>`
    + `<description>${escape(pages.projects.description)}</description><language>en-gb</language>`
    + (changed ? `<lastBuildDate>${rssDate(changed)}</lastBuildDate>` : '')
    + `${items.join('')}</channel></rss>`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } },
  )
}
