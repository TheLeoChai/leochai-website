import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const workspace = await mkdtemp(join(tmpdir(), 'leochai-discovery-'))
const fixtures = {
  'projects/discovery-fixture': 'types: [web]\nstart: null\nend: null',
  'blog/discovery-fixture': 'date: 2025-01-01\ncategory: Example',
  'blog/zh/discovery-fixture': 'date: 2025-01-01\ncategory: Example\nlang: zh',
  'recipes/discovery-fixture': 'date: 2025-01-02\nservings: 2\ningredients: [Test ingredient]\nsteps: [Test step]',
  'notes/discovery-fixture': 'date: 2025-01-03\nproject: discovery-fixture',
}

try {
  for (const path of ['astro.config.mjs', 'package.json', 'src/content.config.ts', 'src/lib/routes.ts', 'src/lib/profile.ts', 'src/features/reading/discovery.ts', 'src/features/reading/entries.ts', 'src/pages/markdown', 'src/pages/rss.xml.ts', 'src/pages/llms.txt.ts', 'src/pages/robots.txt.ts', 'src/pages/sitemap.xml.ts']) {
    await cp(join(root, path), join(workspace, path), { recursive: true })
  }
  // Keep Astro's content store outside the shared dependency junction.
  const config = join(workspace, 'astro.config.mjs')
  await writeFile(config, (await readFile(config, 'utf8')).replace('defineConfig({', "defineConfig({ cacheDir: './.fixture-cache',"))
  await symlink(join(root, 'node_modules'), join(workspace, 'node_modules'), 'junction')
  const astro = JSON.parse(await readFile(join(root, 'node_modules/astro/package.json'), 'utf8'))
  const cli = join(root, 'node_modules/astro', astro.bin.astro)
  for (const [id, metadata] of Object.entries(fixtures)) {
    const path = join(workspace, 'content', id + '.md')
    await mkdir(dirname(path), { recursive: true })
    const title = id.includes('/zh/') ? '测试' : 'Test & <example>'
    await writeFile(path, `---\ntitle: "${title}"\nsummary: "Test summary"\n${metadata}\n---\n\nTest body.\n`)
  }

  for (const [base, origin, launch] of [
    ['/leochai-website/', 'https://theleochai.github.io', true],
    ['/', 'https://www.leochai.com', false],
    ['/', 'https://www.leochai.com', true],
  ]) {
    const prefix = origin + base
    const indexable = base === '/' && launch
    execFileSync(process.execPath, [cli, 'build', '--base', base], {
      cwd: workspace,
      env: { ...process.env, PUBLIC_INDEXING: String(launch), ASTRO_TELEMETRY_DISABLED: '1' },
      stdio: 'inherit',
    })
    const output = path => readFile(join(workspace, 'site', path), 'utf8')
    const [rss, sitemap, llms, robots] = await Promise.all(
      ['rss.xml', 'sitemap.xml', 'llms.txt', 'robots.txt'].map(output),
    )

    assert.ok(rss.includes(`href="${prefix}rss.xml"`))
    assert.ok(rss.includes('<title>Test &amp; &lt;example&gt;</title>'))
    assert.ok(rss.includes(`<guid>${prefix}zh/blog/discovery-fixture/</guid>`))
    const note = rss.indexOf(`<guid>${prefix}notes/discovery-fixture/</guid>`)
    assert.ok(note >= 0 && note < rss.indexOf(`<guid>${prefix}recipes/discovery-fixture/</guid>`))
    assert.ok(!rss.includes(`<guid>${prefix}projects/discovery-fixture/</guid>`))
    assert.ok(sitemap.includes(`hreflang="zh-Hans" href="${prefix}zh/blog/discovery-fixture/"`))
    assert.ok(sitemap.includes(`hreflang="en" href="${prefix}blog/discovery-fixture/"`))
    assert.ok(!sitemap.includes(`${prefix}zh/recipes/discovery-fixture/`))
    assert.ok(sitemap.includes(`<loc>${prefix}zh/</loc>`))
    assert.ok(llms.startsWith('# Leo Chai\n\n> Leo Chai is a software engineer working on AI systems and agent automation.'))
    assert.ok(llms.includes('Profiles: [GitHub](https://github.com/theleochai)'))
    assert.ok(robots.includes(indexable ? `Sitemap: ${prefix}sitemap.xml` : 'Disallow: /'))
    assert.equal(robots.includes('Allow: /'), indexable)

    for (const id of Object.keys(fixtures)) {
      const localized = id.replace('blog/zh/', 'zh/blog/')
      const path = 'markdown/' + localized + '.md'
      const body = await output(path)
      assert.ok(llms.includes(`(${prefix}${path})`))
      assert.ok(body.includes(`${prefix}${localized}/`))
      assert.ok(body.includes('Test body.'))
      assert.ok(!body.includes('summary:'))
    }
    const recipe = await output('markdown/recipes/discovery-fixture.md')
    assert.ok(recipe.includes('Servings · 2'))
    assert.ok(recipe.includes('- Test ingredient'))
    assert.ok(recipe.includes('1. Test step'))
    await assert.rejects(output('markdown/zh/recipes/discovery-fixture.md'), { code: 'ENOENT' })
  }
} finally {
  await rm(workspace, { recursive: true, force: true })
}
