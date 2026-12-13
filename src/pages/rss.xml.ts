import type { APIRoute } from 'astro'
import { entries, response, rss } from '../features/reading/discovery'

export const GET: APIRoute = async ({ site }) =>
  response(rss(site!, await entries()), 'application/rss+xml')
