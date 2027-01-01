import type { APIRoute } from 'astro'
import { postCard } from '../../../lib/og'

export const prerender = false

export const GET: APIRoute = ({ params }) => postCard('project', params['slug'] ?? '')
