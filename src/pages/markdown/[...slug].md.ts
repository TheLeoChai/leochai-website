import type { APIRoute, GetStaticPaths } from 'astro'
import { entries, markdown, markdownSlug, response } from '../../features/reading/discovery'

export const getStaticPaths = (async () => (await entries()).map(entry => ({
  params: { slug: markdownSlug(entry) },
  props: { entry },
}))) satisfies GetStaticPaths

export const GET: APIRoute = ({ site, props }) =>
  response(markdown(site!, props.entry), 'text/markdown')
