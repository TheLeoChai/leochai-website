import type { APIRoute } from 'astro'
import { asset } from '../lib/routes'
import { discoveryUrl, indexing, response } from '../features/reading/discovery'

export const GET: APIRoute = ({ site }) => response([
  'User-agent: *',
  indexing ? 'Allow: /' : 'Disallow: /',
  ...(indexing ? ['Sitemap: ' + discoveryUrl(asset('sitemap.xml'), site!)] : []),
].join('\n'), 'text/plain')
