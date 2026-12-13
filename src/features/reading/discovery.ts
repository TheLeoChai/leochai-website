import { getCollection, type CollectionEntry } from 'astro:content'
import { checkLanguageFolder, listed } from './entries'
import { profiles } from '../../lib/profile'
import { asset, href, pages, type Lang } from '../../lib/routes'

const collections = ['projects', 'blog', 'recipes', 'notes'] as const
const languages = ['en', 'zh'] as const
const languageTags = { en: 'en', zh: 'zh-Hans' } as const
type Collection = typeof collections[number]
type Entry = CollectionEntry<Collection>
type Links = Partial<Record<Lang, string>>

export function discoveryUrl(path: string, site: URL) {
  const origin = import.meta.env.BASE_URL === '/leochai-website/'
    ? 'https://theleochai.github.io'
    : site
  return new URL(path, origin).href
}

export const indexing = import.meta.env.PROD
  && import.meta.env.BASE_URL === '/'
  && import.meta.env.PUBLIC_INDEXING === 'true'

export function response(body: string, type: string) {
  return new Response(body + '\n', {
    headers: { 'Content-Type': type + '; charset=utf-8' },
  })
}

function xml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
}

export async function entries(): Promise<Entry[]> {
  const groups = await Promise.all(collections.map(collection => getCollection(collection)))
  const all = groups.flat()
  all.forEach(checkLanguageFolder)
  return all.sort((a, b) => a.id.localeCompare(b.id, 'en'))
}

function slug(entry: Entry) {
  return entry.id.replace(/^zh\//, '').split('/').map(encodeURIComponent).join('/')
}

function pagePath(entry: Entry) {
  return href(entry.collection + '/' + slug(entry), entry.data.lang)
}

export function markdownSlug(entry: Entry) {
  return (entry.data.lang === 'zh' ? 'zh/' : '') + entry.collection + '/' + entry.id.replace(/^zh\//, '')
}

function markdownPath(entry: Entry) {
  return asset('markdown/' + (entry.data.lang === 'zh' ? 'zh/' : '') + entry.collection + '/' + slug(entry) + '.md')
}

export function sitemap(site: URL, published: Entry[]) {
  const groups = new Map<string, Links>()
  for (const path of listed(published)) {
    groups.set(path, { en: href(path, 'en'), zh: href(path, 'zh') })
  }
  for (const entry of published) {
    const key = entry.collection + '/' + slug(entry)
    const group = groups.get(key) ?? {}
    group[entry.data.lang] = pagePath(entry)
    groups.set(key, group)
  }

  const urls = []
  for (const group of groups.values()) {
    const links = languages.flatMap(lang => {
      const path = group[lang]
      return path ? [{ lang, url: xml(discoveryUrl(path, site)) }] : []
    })
    const alternates = links.length > 1
      ? links.map(({ lang, url }) => `    <xhtml:link rel="alternate" hreflang="${languageTags[lang]}" href="${url}" />`)
      : []
    for (const { url } of links) {
      urls.push(['  <url>', `    <loc>${url}</loc>`, ...alternates, '  </url>'].join('\n'))
    }
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
  ].join('\n')
}

export function rss(site: URL, published: Entry[]) {
  const dated = published.filter(entry => entry.collection !== 'projects')
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
  const items = dated.map(entry => {
    const url = xml(discoveryUrl(pagePath(entry), site))
    return [
      `    <item xml:lang="${languageTags[entry.data.lang]}">`,
      `      <title>${xml(entry.data.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid>${url}</guid>`,
      `      <description>${xml(entry.data.summary)}</description>`,
      `      <pubDate>${entry.data.date.toUTCString()}</pubDate>`,
      '    </item>',
    ].join('\n')
  })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>Leo Chai</title>',
    `    <link>${xml(discoveryUrl(href('', 'en'), site))}</link>`,
    '    <description>Blog posts, recipes and project notes from Leo Chai’s personal site.</description>',
    `    <atom:link href="${xml(discoveryUrl(asset('rss.xml'), site))}" rel="self" type="application/rss+xml" />`,
    ...items,
    '  </channel>',
    '</rss>',
  ].join('\n')
}

function markdownLink(title: string, url: string) {
  return `[${title.replaceAll('\\', '\\\\').replaceAll('[', '\\[').replaceAll(']', '\\]')}](${url})`
}

export function llms(site: URL, published: Entry[]) {
  const output = [
    '# Leo Chai',
    '',
    '> Leo Chai is a software engineer working on AI systems and agent automation. The [OpenProjects](https://github.com/TheLeoChai/openprojects) MCP hub shares project context and delegates work across coding agents.',
    '',
    'Profiles: ' + Object.entries(profiles).map(([name, url]) => markdownLink(name, url)).join(', ') + '.',
    'Outside work: the Split Alice keyboard design, cooking and photography.',
  ]
  languages.forEach((lang, index) => {
    output.push('', lang === 'en' ? '## English' : '## 简体中文', '')
    for (const path of listed(published)) {
      output.push('- ' + markdownLink(pages[path][index], discoveryUrl(href(path, lang), site)))
    }
  })
  if (published.length) {
    output.push('', '## Markdown', '')
    for (const collection of collections) {
      for (const entry of published.filter(entry => entry.collection === collection)) {
        output.push('- ' + markdownLink(entry.data.title, discoveryUrl(markdownPath(entry), site)))
      }
    }
  }
  return output.join('\n')
}

// Project pages draw small figures in HTML. The Markdown version says the same thing in lists.
export function plainFigures(body: string) {
  return body.replace(/<figure\b[\s\S]*?<\/figure>/g, figure => {
    const inside = (tag: string) => figure.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`))?.[1]
    const text = (html: string) => html
      .replace(/<a href="([^"]+)">([\s\S]*?)<\/a>/g, '[$2]($1)')
      .replace(/<\/?code>/g, '`').replace(/<[^>]+>/g, '')
      .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&').trim()
    const rows = [...figure.matchAll(/<dt( class="plain")?>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd>/g)]
      .map(([, plain, term, detail]) => `- ${plain ? `**${text(term)}**` : `\`${text(term)}\``}: ${text(detail)}`)
    const groups = [...figure.matchAll(/<div><b>([\s\S]*?)<\/b>([\s\S]*?)<\/div>/g)]
      .map(([, name, fields]) => `- **${text(name)}**: ${text(fields.replaceAll('</code><code>', '</code>, <code>'))}`)
    const chart = figure.match(/<svg\b[^>]*aria-label="([^"]+)"/)?.[1]
    const caption = inside('figcaption')
    const note = inside('small')
    return [caption && `**${text(caption)}**`, chart, [...rows, ...groups].join('\n'), note && text(note)].filter(Boolean).join('\n\n')
  })
}

export function markdown(site: URL, entry: Entry) {
  const { data } = entry
  const zh = data.lang === 'zh'
  const sections = [`# ${data.title}`, data.summary,
    markdownLink(zh ? '网页版本' : 'Web version', discoveryUrl(pagePath(entry), site))]
  if ('date' in data) sections.push(data.date.toISOString().slice(0, 10))
  if (entry.body?.trim()) sections.push(plainFigures(entry.body.trim()))
  if (entry.collection === 'recipes') {
    sections.push(
      `${zh ? '份量' : 'Servings'} · ${entry.data.servings}`,
      [zh ? '## 食材' : '## Ingredients', '', ...entry.data.ingredients.map(ingredient => '- ' + ingredient)].join('\n'),
      [zh ? '## 步骤' : '## Steps', '', ...entry.data.steps.map((step, index) => `${index + 1}. ${step}`)].join('\n'),
    )
  }
  return sections.join('\n\n')
}
