import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const markdown = (folder: string) => glob({ base: './content/' + folder, pattern: ['**/*.md', '!**/_*', '!**/_*/**'] })
// Errors name the field and say what to write, because Leo reads them after adding a file.
const given = (field: string, example: string) => ({
  error: (issue: { input?: unknown }) => issue.input === undefined
    ? `"${field}" is missing. Add a line such as: ${field}: ${example}`
    : `"${field}" has the wrong type. Write it like: ${field}: ${example}`,
})
const language = z.enum(['en', 'zh'], { error: '"lang" must be en or zh. Leave the line out for English.' }).default('en')
const entry = z.object({
  title: z.string(given('title', '"Post title"')).min(1, '"title" is empty.'),
  summary: z.string(given('summary', '"One sentence for the index."')).min(1, '"summary" is empty.'),
  lang: language,
})
const day = z.preprocess(
  value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
    const date = new Date(value)
    return date.toISOString().slice(0, 10) === value ? date : undefined // 2026-02-31 would roll over to March
  },
  z.date({ error: '"date" must be a real day written YYYY-MM-DD, for example date: 2026-12-01' }),
)
const dated = entry.extend({ date: day })
const list = (field: string, example: string) => z.array(z.string(), given(field, '\n  - ' + example))
  .nonempty(`"${field}" needs at least one item. Add lines starting with "- ", such as: - ${example}`)
const month = z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/)
const media = z.object({
  kind: z.enum(['image', 'video', 'model'], { error: '"kind" must be image, video or model.' }),
  src: z.string(given('src', '/reading/dish.webp')),
  alt: z.string(given('alt', '"Describe the photo."')).min(1, '"alt" is empty. Describe the photo so everyone can tell what it shows.'),
  poster: z.string().optional(),
  caption: z.string().optional(),
})
export const collections = {
  projects: defineCollection({
    loader: markdown('projects'),
    schema: entry.extend({
      types: z.array(z.enum(['ai','hardware','software','web'])).nonempty(),
      start: month.nullable(),
      end: z.union([month, z.literal('ongoing')]).nullable(),
      dateLabel: z.string().optional(), // what the dates cover, when that is not the whole project
      stack: z.array(z.string()).default([]),
      media: z.array(media).default([]),
      demo: z.object({ label: z.string(), href: z.string() }).optional(),
      buildLog: z.array(z.string()).default([]),
    }),
  }),
  blog: defineCollection({
    loader: markdown('blog'),
    schema: dated.extend({ category: z.string(given('category', '"Topic"')).min(1, '"category" is empty.') }),
  }),
  recipes: defineCollection({
    loader: markdown('recipes'),
    schema: dated.extend({
      servings: z.union([z.string().min(1), z.number().positive('"servings" must be more than 0, for example servings: 2')], given('servings', '2')),
      photos: z.array(media).default([]),
      ingredients: list('ingredients', '"100 g rice"'),
      steps: list('steps', '"Cook the rice."'),
    }),
  }),
  notes: defineCollection({
    loader: markdown('notes'),
    schema: dated.extend({ project: z.string() }),
  }),
}
