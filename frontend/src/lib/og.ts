import process from 'node:process'
import displayFont from '@fontsource/rethink-sans/files/rethink-sans-latin-800-normal.woff?inline'
import textFont from '@fontsource/hanken-grotesk/files/hanken-grotesk-latin-400-normal.woff?inline'
import satori from 'satori'
import sharp from 'sharp'
import logoSvg from '../assets/logo.svg?raw'
// A screenshot of the homepage's hero at 1200 x 630, with the header, words and the star behind the logo hidden. It is at
// full brightness: the template below dulls it.
import background from '../assets/og-background.jpg?inline'
import { getPost, getPosts } from './api'
import { longDate } from './date'
import { curlyQuotes, describePost } from './markdown'

/** nginx, which serves uploaded photos. It runs in the same container, like the API. */
const UPLOADS_URL = process.env['UPLOADS_URL'] ?? 'http://127.0.0.1'

export const OG_SIZE = { width: 1200, height: 630 }
const MARGIN = 64
const PHOTO = { width: 460, height: 380 }
const LOGO = { width: 242, height: 108 }

interface Card {
  title: string
  subtitle: string
  /** A data URI, already cropped to PHOTO. */
  photo?: string | undefined
}

type Style = Record<string, string | number>
interface Node {
  type: string
  props: Record<string, unknown>
}

const box = (style: Style, children: (Node | undefined)[] | string = []): Node => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children: typeof children === 'string' ? children : children.filter(Boolean) },
})
const picture = (src: string, size: { width: number; height: number }, style: Style = {}): Node => ({
  type: 'img',
  props: { src, ...size, style },
})

const decode = (dataUri: string) => Buffer.from(dataUri.slice(dataUri.indexOf(',') + 1), 'base64')
const fonts = [
  { name: 'Rethink Sans', data: decode(displayFont), weight: 800 as const },
  { name: 'Hanken Grotesk', data: decode(textFont), weight: 400 as const },
]
const logo = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString('base64')}`

/** Big for short titles, and never so big that the longest word runs out of its column. */
function titleSize(title: string, width: number, hasPhoto: boolean) {
  const [short, medium, long] = hasPhoto ? [72, 60, 50] : [92, 80, 64]
  const size = title.length <= 22 ? short : title.length <= 45 ? medium : long
  const longestWord = Math.max(...title.split(/\s+/).map((word) => word.length))
  return Math.min(size, Math.floor(width / (longestWord * 0.6)))
}

/** Draws a share image as a JPEG. Colours are from tokens.css. */
export async function drawCard({ title, subtitle, photo }: Card): Promise<Buffer> {
  const column = OG_SIZE.width - 2 * MARGIN - (photo ? PHOTO.width + 44 : 90)
  const cover = { position: 'absolute', top: 0, left: 0, ...OG_SIZE }

  const card = box({ ...OG_SIZE, position: 'relative', backgroundColor: '#161b21' }, [
    picture(background, OG_SIZE, cover),
    box({ ...cover, backgroundColor: 'rgba(22, 27, 33, .5)' }),
    box({ ...cover, backgroundImage: 'linear-gradient(to bottom, rgba(22, 27, 33, 0) 20%, rgba(22, 27, 33, .72) 62%, rgba(22, 27, 33, .85) 100%)' }),
    picture(logo, LOGO, { position: 'absolute', top: MARGIN, left: MARGIN }),
    box({ position: 'absolute', left: MARGIN, bottom: MARGIN - 8, width: column, flexDirection: 'column' }, [
      box({
        display: 'block',
        lineClamp: 4,
        color: '#f4f8f5',
        fontFamily: 'Rethink Sans',
        fontSize: titleSize(title, column, Boolean(photo)),
        lineHeight: 1.04,
        letterSpacing: '-.01em',
        textWrap: 'balance',
      }, title),
      box({
        display: 'block',
        lineClamp: photo ? 3 : 2,
        marginTop: 22,
        color: '#c3ced4',
        fontFamily: 'Hanken Grotesk',
        fontSize: photo ? 28 : 32,
        lineHeight: 1.35,
      }, subtitle),
    ]),
    photo
      ? picture(photo, PHOTO, { position: 'absolute', right: MARGIN, bottom: MARGIN, borderRadius: 28, objectFit: 'cover' })
      : undefined,
  ])

  // Satori takes plain objects, but its types ask for React elements.
  const svg = await satori(card as unknown as Parameters<typeof satori>[0], { ...OG_SIZE, fonts })
  return sharp(Buffer.from(svg)).jpeg({ quality: 88, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer()
}

/** The card still works without its photo, so a missing or broken one is only logged. */
async function loadPhoto(path: string): Promise<string | undefined> {
  try {
    const response = await fetch(new URL(path, UPLOADS_URL), { signal: AbortSignal.timeout(8000) })
    if (!response.ok) throw new Error(`status ${response.status}`)
    const photo = await sharp(await response.arrayBuffer())
      .rotate()
      .resize({ ...PHOTO, fit: 'cover' })
      .flatten({ background: '#1c232b' })
      .jpeg({ quality: 92 })
      .toBuffer()
    return `data:image/jpeg;base64,${photo.toString('base64')}`
  } catch (error) {
    console.error(`No photo for share image, ${path}:`, error)
    return undefined
  }
}

export const jpegResponse = (image: Buffer, headers: Record<string, string> = {}) =>
  new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg', ...headers } })

/** The share image of a blog post or project. */
export async function postCard(type: 'blog' | 'project', slug: string): Promise<Response> {
  const [post, posts] = await Promise.all([getPost(type, slug), getPosts().catch(() => [])])
  if (!post) return new Response(null, { status: 404 })
  const cover = posts.find((other) => other.type === type && other.slug === slug)?.coverImage
  const image = await drawCard({
    title: curlyQuotes(post.name),
    subtitle: describePost(post.content) ?? longDate(post.created),
    photo: cover ? await loadPhoto(cover) : undefined,
  })
  return jpegResponse(image, { 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' })
}
