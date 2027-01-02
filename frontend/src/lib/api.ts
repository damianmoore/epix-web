import process from 'node:process'

/** The Django API. Both run in the same container, so it is always local. */
const API_URL = process.env['API_URL'] ?? 'http://127.0.0.1:8000'

export interface PostSummary {
  type: 'blog' | 'project' | 'photos'
  name: string
  slug: string
  /** Photo albums have none. */
  summary?: string
  coverImage: string | null
  created: string
  /** When it was last saved. */
  updated: string
}

export interface Post {
  type: string
  name: string
  slug: string
  /** Markdown, with our own [!gallery-images] extension. */
  content: string
  created: string
  /** When it was last saved. */
  updated: string
}

/** The path of a post's own page. Projects sit under their list at /projects. */
export const postPath = (type: 'blog' | 'project', slug: string) =>
  `/${type === 'project' ? 'projects' : type}/${encodeURIComponent(slug)}`

async function get<T>(path: string): Promise<T | null> {
  const response = await fetch(`${API_URL}/api/${path}/`, { signal: AbortSignal.timeout(8000) })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`API returned ${response.status} for ${path}`)
  return (await response.json()) as T
}

export const getPosts = async () => (await get<PostSummary[]>('posts')) ?? []

export async function getPost(type: 'blog' | 'project', slug: string): Promise<Post | null> {
  const post = await get<Post>(`${type}/${encodeURIComponent(slug)}`)
  // The API calls every post a blog post here, even projects.
  return post && { ...post, type }
}
