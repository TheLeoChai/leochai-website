import type { APIRoute } from 'astro'
import { entries, llms, response } from '../features/reading/discovery'

export const GET: APIRoute = async ({ site }) =>
  response(llms(site!, await entries()), 'text/plain')
