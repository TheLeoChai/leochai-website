// Checks on a built site/ folder. `mode` is 'preview' (built at /leochai-website/, noindex),
// 'root' (built at /, indexing off) or 'launch' (built at /, PUBLIC_INDEXING=true).
// Each check returns a list of problem strings; an empty list means it passed.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { join, posix, relative } from 'node:path'

// Names that must never be published. This repository is public, so they are encoded here too.
export const privateNames = ['Y2llbA==', 'a2F3YWlpbmFz', 'Y2hhaWg='].map(name => Buffer.from(name, 'base64').toString())

const canonicalOrigin = 'https://www.leochai.com'
export const homeBudget = 500_000
export const pageBudget = 800_000

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)])
}

const attrs = text => {
  const found = {}
  for (const [, name, a, b, c] of text.matchAll(/([^\s=/>"']+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) found[name.toLowerCase()] = a ?? b ?? c ?? ''
  return found
}

export function load(dir, mode) {
  const base = mode === 'preview' ? '/leochai-website/' : '/'
  const files = walk(dir).map(file => '/' + relative(dir, file).replaceAll('\\', '/'))
  const pages = files.filter(file => file.endsWith('.html')).map(file => {
    const html = readFileSync(join(dir, file), 'utf8')
    const body = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, m => m.replace(/>[\s\S]*</, '><')).replace(/<!--[\s\S]*?-->/g, '')
    const tags = [...body.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)].map(m => ({ name: m[1].toLowerCase(), attrs: attrs(m[2]), index: m.index }))
    const path = base + file.slice(1).replace(/index\.html$/, '')
    return { file, path, html, body, tags }
  })
  return { dir, mode, base, files, pages, read: file => readFileSync(join(dir, file), 'utf8') }
}

// Map a URL found in a page to a file in the site, or report why it cannot be found.
function resolve(site, from, url) {
  if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) {
    const own = url.match(/^https:\/\/(leochai\.com|theleochai\.github\.io)(\/.*)?$/i)
    if (!own) return { skip: true }
    url = own[2] ?? '/'
    if (own[1].toLowerCase() === 'leochai.com' && site.mode === 'preview') url = site.base + url.slice(1)
  }
  let [path] = url.split('#')
  ;[path] = path.split('?')
  if (!path) return { file: from.file }
  if (!path.startsWith('/')) path = posix.join(from.path, path)
  if (!path.startsWith(site.base)) return { error: `${url} is outside ${site.base}` }
  path = decodeURI(path.slice(site.base.length))
  const candidates = path === '' || path.endsWith('/') ? [path + 'index.html'] : [path, path + '/index.html']
  const file = candidates.map(c => '/' + c).find(c => site.files.includes(c))
  return file ? { file } : { error: `${url} does not exist` }
}

const urlAttrs = ['href', 'src', 'poster', 'data-src', 'data-poster', 'action']

function check(name, run) { return { name, run } }

export const checks = [
  check('internal links, images, scripts and fragments resolve', site => {
    const problems = []
    const ids = new Map(site.pages.map(page => [page.file, new Set(page.tags.map(t => t.attrs.id).filter(Boolean))]))
    for (const page of site.pages) {
      for (const tag of page.tags) {
        const urls = urlAttrs.flatMap(a => tag.attrs[a] === undefined ? [] : [tag.attrs[a]])
        if (tag.attrs.srcset) urls.push(...tag.attrs.srcset.split(',').map(s => s.trim().split(/\s+/)[0]))
        for (const url of urls.filter(Boolean)) {
          if (tag.name === 'link' && /canonical|alternate/.test(tag.attrs.rel ?? '')) continue
          const result = resolve(site, page, url)
          if (result.skip) continue
          if (result.error) { problems.push(`${page.file}: <${tag.name}> ${result.error}`); continue }
          const fragment = url.split('#')[1]
          if (fragment && result.file.endsWith('.html') && !ids.get(result.file)?.has(decodeURIComponent(fragment))) {
            problems.push(`${page.file}: ${url} points to a missing id "${fragment}"`)
          }
        }
      }
    }
    for (const css of site.files.filter(f => f.endsWith('.css'))) {
      for (const [, , url] of site.read(css).matchAll(/url\((["']?)([^)"']+)\1\)/g)) {
        if (/^(data:|#)/.test(url)) continue
        const found = url.startsWith('/') ? resolve(site, { path: '/', file: css }, url) : { file: posix.join(posix.dirname(css), url.split(/[?#]/)[0]) }
        if (!site.files.includes(found.file)) problems.push(`${css}: url(${url}) does not exist`)
      }
    }
    return problems
  }),

  check('no duplicate ids on a page', site => site.pages.flatMap(page => {
    const seen = new Set()
    const dupes = new Set()
    for (const { attrs } of page.tags) if (attrs.id !== undefined) (seen.has(attrs.id) ? dupes : seen).add(attrs.id)
    return [...dupes].map(id => `${page.file}: id="${id}" is used more than once`)
  })),

  check('every page has a title, description, language and one h1; images, frames and links have text alternatives', site => site.pages.flatMap(page => {
    const problems = []
    const here = message => problems.push(`${page.file}: ${message}`)
    const title = page.body.match(/<title>([\s\S]*?)<\/title>/)?.[1].trim()
    if (!title) here('missing or empty <title>')
    if (!page.tags.some(t => t.name === 'meta' && t.attrs.name === 'description' && t.attrs.content?.trim())) here('missing meta description')
    if (!page.tags.find(t => t.name === 'html')?.attrs.lang) here('missing <html lang>')
    const h1 = page.tags.filter(t => t.name === 'h1').length
    if (h1 !== 1) here(`has ${h1} <h1> elements, expected 1`)
    for (const tag of page.tags) {
      const label = `<${tag.name}${tag.attrs.src ? ` src="${tag.attrs.src}"` : ''}>`
      if (tag.name === 'img' && tag.attrs.alt === undefined) here(`${label} has no alt attribute (use alt="" only for decoration)`)
      if (tag.name === 'iframe' && !tag.attrs.title?.trim()) here(`${label} has no title`)
      if (tag.name === 'model-viewer' && !tag.attrs.alt?.trim()) here(`${label} has no alt text`)
    }
    for (const [, name, open, inner] of page.body.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
      const a = attrs(open)
      if (name.toLowerCase() === 'a' && a.href === undefined) continue // a placeholder that script fills in
      const text = inner.replace(/<img\b[^>]*\balt="([^"]+)"[^>]*>/gi, ' $1 ').replace(/<[^>]+>/g, '').trim()
      if (!text && !a['aria-label']?.trim() && !a['aria-labelledby'] && !a.title?.trim()) here(`<${name}${a.href ? ` href="${a.href}"` : ''}> has no accessible name`)
    }
    return problems
  })),

  check(`weight budget: Home under ${homeBudget / 1000} KB, any page under ${pageBudget / 1000} KB`, site => {
    const size = file => site.files.includes(file) ? statSync(join(site.dir, file)).size : 0
    const problems = []
    for (const page of site.pages) {
      const loaded = new Set([page.file])
      const css = []
      const scripts = []
      const take = (list, url) => {
        const found = resolve(site, page, url)
        if (found.file && !loaded.has(found.file)) { loaded.add(found.file); list?.push(found.file) }
      }
      for (const tag of page.tags) {
        if (tag.name === 'link' && tag.attrs.rel === 'stylesheet') take(css, tag.attrs.href)
        else if (tag.name === 'link' && /modulepreload/.test(tag.attrs.rel ?? '')) take(scripts, tag.attrs.href)
        else if (tag.name === 'link' && tag.attrs.rel === 'preload') take(null, tag.attrs.href)
        else if (tag.name === 'script' && tag.attrs.src) take(scripts, tag.attrs.src)
        else if ((tag.name === 'img' || tag.name === 'source') && tag.attrs.loading !== 'lazy' && tag.attrs.src) take(null, tag.attrs.src)
      }
      for (const file of scripts) { // static imports only; import() loads on demand
        for (const [, spec] of site.read(file).matchAll(/(?:from|import)\s*["'](\.\/[^"']+)["']/g)) {
          const target = posix.join(posix.dirname(file), spec)
          if (site.files.includes(target) && !loaded.has(target)) { loaded.add(target); scripts.push(target) }
        }
      }
      for (const file of css) { // the Latin subsets are what a Latin page downloads
        for (const [, url] of site.read(file).matchAll(/url\(["']?([^)"']+\.woff2)["']?\)/g)) {
          const font = resolve(site, { path: '/', file }, url).file
          if (font && /-latin-wght/.test(font)) loaded.add(font)
        }
      }
      const bytes = [...loaded].reduce((sum, file) => sum + size(file), 0)
      const isHome = page.path === site.base || page.path === site.base + 'zh/'
      const limit = isHome ? homeBudget : pageBudget
      if (bytes > limit) problems.push(`${page.file}: loads ~${bytes} bytes, over the ${limit} budget`)
    }
    return problems
  }),

  check('indexing matches the build mode (preview/root noindex, launch indexable)', site => {
    const problems = []
    const robots = site.read('/robots.txt')
    const launch = site.mode === 'launch'
    for (const page of site.pages) {
      const noindex = page.tags.some(t => t.name === 'meta' && t.attrs.name === 'robots' && /noindex/i.test(t.attrs.content ?? ''))
      if (noindex === launch && !(launch && /404/.test(page.file))) problems.push(`${page.file}: ${launch ? 'has noindex in a launch build' : 'is missing <meta name="robots" content="noindex">'}`)
    }
    if (launch) {
      if (!/^Allow: \/$/m.test(robots) || /^Disallow: \/$/m.test(robots)) problems.push('robots.txt must allow crawling in a launch build')
      if (!robots.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`)) problems.push('robots.txt must list the sitemap in a launch build')
    } else {
      if (!/^Disallow: \/$/m.test(robots) || /^Allow:/m.test(robots)) problems.push('robots.txt must be "Disallow: /" in a build that is not a launch')
      if (/^Sitemap:/m.test(robots)) problems.push('robots.txt must not advertise the sitemap in a build that is not a launch')
    }
    return problems
  }),

  check('canonical, hreflang, open graph and JSON-LD are present and consistent', site => {
    const problems = []
    const toSite = url => { // an absolute leochai.com URL as a file in this build
      const path = new URL(url).pathname
      const found = resolve(site, { path: '/', file: '' }, site.mode === 'preview' ? site.base + path.slice(1) : path)
      return found.file
    }
    const canonicalOf = page => page.tags.find(t => t.name === 'link' && t.attrs.rel === 'canonical')?.attrs.href
    const byCanonical = new Map(site.pages.map(page => [canonicalOf(page), page]))
    for (const page of site.pages) {
      const here = message => problems.push(`${page.file}: ${message}`)
      const links = page.tags.filter(t => t.name === 'link' && t.attrs.rel === 'canonical')
      const canonical = canonicalOf(page)
      if (links.length !== 1) { here(`has ${links.length} canonical links, expected 1`); continue }
      if (!canonical.startsWith(canonicalOrigin + '/')) here(`canonical ${canonical} is not on ${canonicalOrigin}`)
      else if (toSite(canonical) !== page.file) here(`canonical ${canonical} does not point at this page`)
      const meta = key => page.tags.find(t => t.name === 'meta' && (t.attrs.property === key || t.attrs.name === key))?.attrs.content
      for (const key of ['og:title', 'og:description', 'og:url', 'og:image', 'twitter:card']) if (!meta(key)) here(`missing ${key}`)
      if (meta('og:url') && meta('og:url') !== canonical) here('og:url differs from canonical')
      const image = meta('og:image')
      if (image && !(image.startsWith(canonicalOrigin + '/') && toSite(image))) here(`og:image ${image} is not a file in this build`)
      const zh = page.path.startsWith(site.base + 'zh/')
      const lang = page.tags.find(t => t.name === 'html')?.attrs.lang
      if (lang !== (zh ? 'zh-Hans' : 'en')) here(`<html lang="${lang}"> does not match the URL`)

      const other = zh ? page.file.replace('/zh/', '/') : '/zh' + page.file
      const hreflang = Object.fromEntries(page.tags.filter(t => t.name === 'link' && t.attrs.rel === 'alternate' && t.attrs.hreflang).map(t => [t.attrs.hreflang, t.attrs.href]))
      if (site.files.includes(other) && !(hreflang.en && hreflang['zh-Hans'])) here('has a translation but no hreflang links for en and zh-Hans')
      for (const href of Object.values(hreflang)) if (!byCanonical.has(href)) here(`hreflang ${href} is not the canonical URL of a page`)
      if (hreflang.en && hreflang.en === canonical && hreflang['zh-Hans'] && byCanonical.get(hreflang['zh-Hans'])?.tags.find(t => t.attrs.hreflang === 'en')?.attrs.href !== canonical) here('hreflang links are not reciprocal')

      const blocks = [...page.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      if (blocks.length !== 1) { here(`has ${blocks.length} JSON-LD blocks, expected 1`); continue }
      let graph
      try { graph = JSON.parse(blocks[0][1]) } catch (error) { here(`JSON-LD does not parse: ${error.message}`); continue }
      const nodes = graph['@graph'] ?? []
      const type = name => nodes.find(n => n['@type'] === name)
      if (graph['@context'] !== 'https://schema.org') here('JSON-LD @context must be https://schema.org')
      if (!type('WebSite')) here('JSON-LD has no WebSite')
      const isHome = page.path === site.base || page.path === site.base + 'zh/'
      if (isHome) {
        const person = type('ProfilePage')?.mainEntity
        if (person?.name !== 'Leo Chai') here('Home JSON-LD needs a ProfilePage whose mainEntity is Person "Leo Chai"')
        else {
          if (!person.sameAs?.length || !person.sameAs.every(u => u.startsWith('https://'))) here('Person needs https sameAs profile links')
          if (!/software engineer|软件工程师/i.test(`${person.jobTitle ?? ''} ${person.description ?? ''}`)) here('Person needs a jobTitle or description that says software engineer')
        }
      } else {
        const crumbs = type('BreadcrumbList')
        if (!crumbs) here('JSON-LD has no BreadcrumbList')
        else for (const { item } of crumbs.itemListElement) if (!byCanonical.has(item)) here(`breadcrumb ${item} is not the canonical URL of a page`)
      }
      for (const kind of ['BlogPosting', 'Recipe']) {
        const node = type(kind)
        if (node) for (const key of ['headline', 'datePublished', 'author']) if (!node[key]) here(`${kind} JSON-LD is missing ${key}`)
      }
    }
    return problems
  }),

  check('sitemap, RSS, llms.txt and Markdown versions agree with the built pages', site => {
    const problems = []
    const origin = site.mode === 'preview' ? 'https://theleochai.github.io' : canonicalOrigin
    const local = url => url.startsWith(origin + site.base) ? url.slice(origin.length) : null
    const pageFiles = new Set(site.pages.map(p => p.file))
    const toFile = url => { const r = local(url) && resolve(site, { path: '/', file: '' }, local(url)); return r?.file }
    const sitemap = site.read('/sitemap.xml')
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
    for (const url of locs) if (!toFile(url) || !pageFiles.has(toFile(url))) problems.push(`sitemap.xml: ${url} is not a built page`)
    for (const [, url] of sitemap.matchAll(/hreflang="[^"]+" href="([^"]+)"/g)) if (!locs.includes(url)) problems.push(`sitemap.xml: alternate ${url} is not listed as a <loc>`)
    const listed = new Set(locs.map(toFile))
    for (const page of site.pages) {
      if (!listed.has(page.file) && !/404/.test(page.file)) problems.push(`sitemap.xml: missing ${page.file}`)
    }
    const rss = site.read('/rss.xml')
    for (const [, url] of rss.matchAll(/<link>([^<]+)<\/link>/g)) if (!pageFiles.has(toFile(url))) problems.push(`rss.xml: ${url} is not a built page`)
    const dates = [...rss.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map(m => Date.parse(m[1]))
    if (dates.some(Number.isNaN)) problems.push('rss.xml: unparseable pubDate')
    if (dates.some((d, i) => i && d > dates[i - 1])) problems.push('rss.xml: items are not newest first')
    const llms = site.read('/llms.txt')
    if (!/^# Leo Chai$/m.test(llms)) problems.push('llms.txt: must start with "# Leo Chai"')
    if (!/^> .*software engineer.*AI systems and agent automation/m.test(llms)) problems.push('llms.txt: summary must say Leo is a software engineer working on AI systems and agent automation')
    for (const [, url] of llms.matchAll(/\]\((https:[^)]+)\)/g)) {
      if (!url.startsWith(origin)) continue // profile links
      const file = toFile(url)
      if (!file) problems.push(`llms.txt: ${url} does not exist`)
    }
    for (const file of site.files.filter(f => f.startsWith(site.base === '/' ? '/markdown/' : '/markdown/') && f.endsWith('.md'))) {
      const body = site.read(file)
      const web = body.match(/\]\((https:[^)]+)\)/)?.[1]
      if (!/^# .+/.test(body)) problems.push(`${file}: no title`)
      if (!web || !pageFiles.has(toFile(web))) problems.push(`${file}: web version link ${web} is not a built page`)
      if (!llms.includes(origin + site.base + file.slice(1))) problems.push(`${file}: not listed in llms.txt`)
    }
    return problems
  }),

  check('Markdown versions hold no raw figure or SVG markup', site => site.files.filter(f => f.startsWith('/markdown/') && f.endsWith('.md')).flatMap(file => {
    const prose = site.read(file).replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]+`/g, '')
    const tag = prose.match(/<\/?(?:figure|figcaption|svg|path|dl|dt|dd)\b[^>]*>/i)
    return tag ? [`${file}: contains raw HTML ${tag[0].slice(0, 40)}`] : []
  })),

  check('privacy: no private IPs, local paths, private names or secrets in the built output', site => {
    const rules = [
      ['a private IP address', /(?<![\d.])(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01])|127\.\d{1,3}|169\.254)\.\d{1,3}\.\d{1,3}(?![\d.])/],
      ['a local hostname', /\b(?:localhost:\d+|[\w-]+\.(?:local|lan|internal))\b(?!\()/i],
      ['a local file path', /[A-Za-z]:(?:\\{1,4}|\/)(?:Users|Github|Documents|Windows|Program Files|Temp)\b|\/mnt\/[a-z]\/|\/home\/[a-z][\w-]*\//i],
      ['a private name', new RegExp(`\\b(?:${privateNames.join('|')})\\b`, 'i')],
      ['an API key or token', /\b(?:sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16}|xox[abprs]-[\w-]{10,}|AIza[\w-]{35})/],
      ['a private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
      ['a JWT', /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\./],
      ['a hard-coded secret', /\b(?:api[_-]?key|secret|token|passwd|password)["']?\s*[:=]\s*["'][^"'\s]{12,}["']/i],
    ]
    const problems = []
    for (const file of site.files) {
      const text = readFileSync(join(site.dir, file), 'latin1')
      for (const [what, pattern] of rules) {
        const hit = text.match(pattern)
        if (hit) problems.push(`${file}: found ${what} (${JSON.stringify(hit[0].slice(0, 40))})`)
      }
    }
    return problems
  }),
]

export function runChecks(dir, mode) {
  const site = load(dir, mode)
  return checks.map(({ name, run }) => ({ name, problems: run(site) }))
}
