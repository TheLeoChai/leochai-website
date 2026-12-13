// Follows src/features/reading/publishing.md exactly: the templates are read from that file, so the
// instructions Leo reads are the instructions that get tested. Builds run in a temporary copy.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { runChecks } from '../built/checks.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const guide = readFileSync(join(root, 'src/features/reading/publishing.md'), 'utf8')
const [blogTemplate, recipeTemplate] = [...guide.matchAll(/```md\n([\s\S]*?)```/g)].map(m => m[1])
const workspace = mkdtempSync(join(tmpdir(), 'leochai-publishing-'))
const cli = join(root, 'node_modules/astro/bin/astro.mjs')
const skip = new Set(['node_modules', '.git', 'site', '.build', '.astro', '.review'])

before(() => {
  cpSync(root, workspace, { recursive: true, filter: source => !skip.has(source.slice(root.length).split(/[\\/]/)[0]) })
  symlinkSync(join(root, 'node_modules'), join(workspace, 'node_modules'), 'junction')
  for (const folder of ['blog', 'recipes']) rmSync(join(workspace, 'content', folder), { recursive: true, force: true })
})
after(() => rmSync(workspace, { recursive: true, force: true }))

const file = (path, text) => { mkdirSync(dirname(join(workspace, path)), { recursive: true }); writeFileSync(join(workspace, path), text) }
const remove = path => rmSync(join(workspace, path), { recursive: true, force: true })
const dated = text => text.replace('YYYY-MM-DD', '2026-12-01')
function build(out, { base = '/', indexing = 'true' } = {}) {
  const run = spawnSync(process.execPath, [cli, 'build', '--outDir', out, ...(base === '/' ? [] : ['--base', base])], {
    cwd: workspace, encoding: 'utf8', env: { ...process.env, PUBLIC_INDEXING: indexing, ASTRO_TELEMETRY_DISABLED: '1' },
  })
  return { ok: run.status === 0, output: run.stdout + run.stderr }
}
const clean = text => text.replace(/\u001b\[[0-9;]*m/g, '')

test('the templates in publishing.md are present', () => {
  assert.ok(blogTemplate?.includes('category:') && recipeTemplate?.includes('servings:'))
})

test('one blog file, one recipe file and a photo build into pages, feeds and Markdown', () => {
  file('content/blog/my-title.md', dated(blogTemplate))
  file('content/recipes/my-dish.md', dated(recipeTemplate))
  cpSync(join(root, 'public/mark.svg'), join(workspace, 'public/reading/dish.webp'))
  for (const [mode, base, indexing] of [['preview', '/leochai-website/', 'false'], ['launch', '/', 'true']]) {
    const out = `.build/${mode}`
    const { ok, output } = build(out, { base, indexing })
    assert.ok(ok, clean(output))
    const prefix = mode === 'preview' ? 'https://theleochai.github.io/leochai-website/' : 'https://www.leochai.com/'
    const site = path => readFileSync(join(workspace, out, path), 'utf8')
    for (const path of ['blog/my-title/index.html', 'recipes/my-dish/index.html', 'markdown/blog/my-title.md', 'markdown/recipes/my-dish.md']) {
      assert.ok(existsSync(join(workspace, out, path)), path)
    }
    assert.ok(site('blog/index.html').includes('Post title') && site('recipes/index.html').includes('Dish name'))
    // Recipes gets a tab, and Home links to it, only once there is one.
    assert.match(site('blog/index.html'), /<nav[^]*\/recipes\/"[^>]*>Recipes<\/a>[^]*<\/nav>/)
    assert.match(site('index.html'), /<a href="[^"]*\/recipes\/"[^>]*>cook<\/a>/)
    assert.ok(site('rss.xml').includes(prefix + 'blog/my-title/') && site('rss.xml').includes(prefix + 'recipes/my-dish/'))
    assert.ok(site('sitemap.xml').includes(prefix + 'recipes/my-dish/'))
    assert.ok(site('llms.txt').includes(prefix + 'markdown/blog/my-title.md'))
    assert.match(site('blog/my-title/index.html'), /"@type":"BlogPosting"[^]*"datePublished":"2026-12-01"/)
    assert.match(site('recipes/my-dish/index.html'), /"@type":"Recipe"[^]*"recipeIngredient":\["Quantity and ingredient"\]/)
    assert.ok(site('recipes/my-dish/index.html').includes('alt="Describe the finished dish."'))
    // Everything the new pages link to exists (the photo path in the recipe included).
    const broken = runChecks(join(workspace, out), mode).filter(c => /links|duplicate/.test(c.name)).flatMap(c => c.problems)
    assert.deepEqual(broken, [])
  }
})

test('a Chinese translation in zh/ with lang: zh appears under /zh/; without lang it is refused', () => {
  file('content/blog/zh/my-title.md', dated(blogTemplate).replace('category:', 'lang: zh\ncategory:'))
  assert.ok(build('.build/zh').ok)
  assert.ok(existsSync(join(workspace, '.build/zh/zh/blog/my-title/index.html')))
  file('content/blog/zh/my-title.md', dated(blogTemplate))
  const { ok, output } = build('.build/zh-bad')
  assert.equal(ok, false)
  assert.match(clean(output), /content\/blog\/zh\/my-title\.md: it is in zh\/, so add the line "lang: zh"/)
  remove('content/blog/zh')
})

test('files and folders starting with an underscore are drafts and stay out of the build', () => {
  file('content/blog/_draft.md', dated(blogTemplate).replace('Post title', 'Secret draft'))
  file('content/blog/_drafts/idea.md', dated(blogTemplate).replace('Post title', 'Secret idea'))
  const { ok, output } = build('.build/drafts')
  assert.ok(ok, clean(output))
  const out = join(workspace, '.build/drafts')
  assert.ok(!readFileSync(join(out, 'blog/index.html'), 'utf8').includes('Secret'))
  assert.ok(!existsSync(join(out, 'blog/_draft')) && !existsSync(join(out, 'markdown/blog/_draft.md')))
  remove('content/blog/_draft.md'); remove('content/blog/_drafts')
})

// A mistake in the file must stop the build with a message that says what to write.
const mistakes = [
  ['a missing summary', 'blog', blogTemplate.replace(/summary:.*\n/, ''), /"summary" is missing\. Add a line such as: summary: "One sentence for the index\."/],
  ['a date that is not YYYY-MM-DD', 'blog', blogTemplate.replace('YYYY-MM-DD', 'Dec 1'), /"date" must be a real day written YYYY-MM-DD/],
  ['a date left as the placeholder', 'blog', blogTemplate, /"date" must be a real day written YYYY-MM-DD/],
  ['an impossible quoted date', 'blog', blogTemplate.replace('YYYY-MM-DD', '"2026-02-31"'), /"date" must be a real day/],
  ['an unknown language', 'blog', dated(blogTemplate).replace('category:', 'lang: fr\ncategory:'), /"lang" must be en or zh/],
  ['an empty title', 'blog', dated(blogTemplate).replace('"Post title"', '""'), /"title" is empty/],
  ['a missing category', 'blog', dated(blogTemplate).replace(/category:.*\n/, ''), /"category" is missing/],
  ['a photo with no alt text', 'recipes', dated(recipeTemplate).replace(/ +alt:.*\n/, ''), /"alt" is missing/],
  ['no ingredients', 'recipes', dated(recipeTemplate).replace(/ingredients:\n  - .*\n/, 'ingredients: []\n'), /"ingredients" needs at least one item/],
  ['no steps', 'recipes', dated(recipeTemplate).replace(/steps:\n  - .*\n/, ''), /"steps" is missing/],
  ['zero servings', 'recipes', dated(recipeTemplate).replace('servings: 2', 'servings: 0'), /"servings" must be more than 0/],
]
for (const [what, folder, text, expected] of mistakes) {
  test(`the build refuses ${what} and says how to fix it`, () => {
    file(`content/${folder}/oops.md`, text)
    const { ok, output } = build('.build/oops')
    remove(`content/${folder}/oops.md`)
    assert.equal(ok, false)
    assert.match(clean(output), expected)
    assert.match(clean(output), new RegExp(`content[\\\\/]${folder}[\\\\/]oops\\.md|${folder} → oops`))
  })
}
