import { Marked } from 'marked'
import { gfmHeadingId } from 'marked-gfm-heading-id'

export interface GalleryImage {
  src: string
  /** Entries like "/path/image.jpg 500w". */
  srcSet?: string[]
  width: number
  height: number
}

export type Block = { type: 'html'; html: string } | { type: 'gallery'; images: GalleryImage[] }

// Heading ids keep links to sections of old posts working.
const marked = new Marked(gfmHeadingId())
const GALLERY = /(\[!gallery-images .+?\]\])/

/** Splits a post into HTML and the image galleries that Django expands from [!gallery-dir]. */
export function parsePost(content: string): Block[] {
  return content.split(GALLERY).flatMap((part): Block[] => {
    const images = part.match(/^\[!gallery-images (.+\])\]$/)?.[1]
    if (images) return [{ type: 'gallery', images: JSON.parse(images) as GalleryImage[] }]
    return part.trim() ? [{ type: 'html', html: marked.parse(part, { async: false }) }] : []
  })
}
