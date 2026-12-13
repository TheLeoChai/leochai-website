export const pages = {
  '': ['Home', '首页'],
  projects: ['Projects', '项目'],
  blog: ['Blog', '博客'],
  recipes: ['Recipes', '食谱'],
  ask: ['Ask me', '问我'],
  'little-world': ['AI Simulation', 'AI 模拟'],
} as const
export type Page = keyof typeof pages
export type Lang = 'en' | 'zh'
export function locales() {
  return (['en','zh'] as const).map(lang => ({
    params: { lang: lang === 'en' ? undefined : lang },
    props: { lang },
  }))
}
export function asset(path: string) {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path.replace(/^\//, '')
}
export function href(path: string, lang: Lang) {
  return asset((lang === 'zh' ? 'zh/' : '') + (path ? path + '/' : ''))
}
