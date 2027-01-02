import { Marked } from 'marked'
import { gfmHeadingId } from 'marked-gfm-heading-id'

export interface GalleryImage {
  src: string
  /** Entries like "/path/image.jpg 500w". */
  srcSet?: string[]
  width: number
  height: number
  /** Empty unless it was filled in when the photo was uploaded. */
  alt?: string
}

export type Block = { type: 'html'; html: string } | { type: 'gallery'; images: GalleryImage[] }

// Heading ids keep links to sections of old posts working.
const marked = new Marked(gfmHeadingId(), {
  walkTokens(token) {
    // Words only: code and HTML are other kinds of token.
    if (token.type === 'text') token.text = curlyQuotes(token.text)
  },
})
const GALLERY = /(\[!gallery-images .+?\]\])/

/** Posts are typed with straight quotes. The style guide wants curly ones. */
export function curlyQuotes(text: string) {
  return text
    .replace(/(^|[\s([{\u2013\u2014])"/g, '$1“')
    .replace(/"/g, '”')
    // Words that lost their start, including what follows a link: "GitHub's".
    .replace(/^'(?=(?:s|t|d|m|re|ve|ll)\b)/, '’')
    .replace(/(^|[\s([{\u2013\u2014“])'(?!\d\ds?\b)/g, '$1‘')
    .replace(/'/g, '’')
}

/** The start of a post's first paragraph as plain text, for descriptions. */
export function describePost(content: string): string | undefined {
  const html = parsePost(content).find((block) => block.type === 'html')?.html ?? ''
  const text = html.match(/<p>(.*?)<\/p>/s)?.[1]
    ?.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
    // Already escaped by the Markdown parser, and whatever shows it escapes it again.
    .replace(/&quot;/g, '"').replace(/&#39;/g, '’').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
  if (!text || text.length <= 200) return text || undefined
  return `${text.slice(0, 199).replace(/[\s,.;:–—-]*\s\S*$/, '')}…`
}

function renderMarkdown(text: string, shift: number): string {
  const html = marked.parse(text, { async: false })
  return shift ? html.replace(/<(\/?)h([1-5])(?=[ >])/g, (_, slash: string, level: string) => `<${slash}h${Number(level) + shift}`) : html
}

/** Splits a post into HTML and the image galleries that Django expands from [!gallery-dir]. */
export function parsePost(content: string): Block[] {
  // The page's title is its only h1, so posts that use them have every heading moved down a level.
  const shift = marked.lexer(content).some((token) => token.type === 'heading' && token.depth === 1) ? 1 : 0
  return content.split(GALLERY).flatMap((part): Block[] => {
    const images = part.match(/^\[!gallery-images (.+\])\]$/)?.[1]
    if (images) return [{ type: 'gallery', images: JSON.parse(images) as GalleryImage[] }]
    return part.trim() ? [{ type: 'html', html: renderMarkdown(part, shift) }] : []
  })
}
