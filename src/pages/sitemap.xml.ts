import type { APIRoute } from 'astro'
import { entries, response, sitemap } from '../features/reading/discovery'

export const GET: APIRoute = async ({ site }) =>
  response(sitemap(site!, await entries()), 'application/xml')
