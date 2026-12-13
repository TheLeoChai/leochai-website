import { getCollection, type CollectionEntry } from 'astro:content'
import { href, pages, type Lang, type Page } from '../../lib/routes'

export type Reading = CollectionEntry<'blog' | 'recipes' | 'notes'>
export const slug = (entry: { id: string }) => entry.id.replace(/^zh\//, '')
export const url = (entry: Reading) => href(entry.collection + '/' + slug(entry), entry.data.lang)
export const day = (date: Date) => date.toISOString().slice(0, 10)
export const displayDate = (date: Date, lang: Lang) =>
  date.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' })

// A translation lives in zh/ and says lang: zh. Getting one wrong would silently overwrite the English page.
export function checkLanguageFolder(entry: { id: string; collection: string; data: { lang: Lang } }) {
  const inZh = entry.id.startsWith('zh/')
  if (inZh !== (entry.data.lang === 'zh')) {
    throw new Error(`content/${entry.collection}/${entry.id}.md: ${inZh ? 'it is in zh/, so add' : 'it is not in zh/, so remove'} the line "lang: zh".`)
  }
}

export async function paths(collection: Reading['collection']) {
  const entries = await getCollection(collection)
  entries.forEach(checkLanguageFolder)
  return entries.map(entry => {
    const translation = entries.find(other =>
      other.data.lang !== entry.data.lang && slug(other) === slug(entry))
    return {
      params: { lang: entry.data.lang === 'zh' ? 'zh' : undefined, slug: slug(entry) },
      props: { entry, alternate: translation && url(translation) },
    }
  })
}

// Recipes has no page, tab or sitemap entry until there is a recipe to show.
export const listed = (published: { collection: string }[]) =>
  (Object.keys(pages) as Page[]).filter(page => page !== 'recipes' || published.some(entry => entry.collection === page))

export const bio = {
  en: 'Leo Chai is a software engineer working on AI systems and automating software development with AI agents.',
  zh: 'Leo Chai 是一名软件工程师，专注于 AI 系统和利用智能体实现软件开发自动化。',
}