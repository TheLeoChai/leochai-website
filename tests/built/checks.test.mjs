// Each check must pass on a good site and fail on a site with exactly one thing wrong.
import assert from 'node:assert/strict'
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, test } from 'node:test'
import { checks, runChecks, privateNames } from './checks.mjs'

const origin = 'https://www.leochai.com'
const temp = mkdtempSync(join(tmpdir(), 'leochai-checks-'))
after(() => rmSync(temp, { recursive: true, force: true }))

function page({ path, lang = 'en', title = 'Page', body = '<h1>Page</h1>', head = '', noindex = true, home = false, alternate = true }) {
  const url = origin + path
  const other = origin + (lang === 'zh' ? path.slice(3) : '/zh' + path)
  const person = { '@type': 'Person', name: 'Leo Chai', jobTitle: 'Software engineer', sameAs: ['https://github.com/theleochai'] }
  const graph = [{ '@type': 'WebSite', name: 'Leo Chai' }, home
    ? { '@type': 'ProfilePage', mainEntity: person }
    : { '@type': 'BreadcrumbList', itemListElement: [{ item: origin + '/' }] }]
  return `<!DOCTYPE html><html lang="${lang === 'zh' ? 'zh-Hans' : 'en'}"><head><meta charset="utf-8"><title>${title}</title>
<meta name="description" content="About the page.">${noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${url}">${alternate ? `<link rel="alternate" hreflang="en" href="${origin + path.replace(/^\/zh/, '') || '/'}"><link rel="alternate" hreflang="zh-Hans" href="${origin + '/zh' + path.replace(/^\/zh/, '')}">` : ''}
<meta property="og:title" content="${title}"><meta property="og:description" content="d"><meta property="og:url" content="${url}"><meta property="og:image" content="${origin}/mark.svg"><meta name="twitter:card" content="summary">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>${head}</head><body>${body}</body></html>`
}

// A small site that passes every check in the given mode.
function goodSite(mode) {
  const launch = mode === 'launch'
  const base = mode === 'preview' ? '/leochai-website/' : '/'
  const files = {
    'index.html': page({ path: '/', home: true, noindex: !launch, head: '<link rel="stylesheet" href="' + base + '_astro/a.css">', body: `<h1>Leo</h1><a href="${base}about/#top">About</a><img alt="" src="${base}mark.svg">` }),
    'zh/index.html': page({ path: '/zh/', lang: 'zh', home: true, noindex: !launch }),
    'about/index.html': page({ path: '/about/', noindex: !launch, alternate: false, body: '<h1 id="top">About</h1>' }),
    '_astro/a.css': `a{background:url(${base}mark.svg)}`,
    'mark.svg': '<svg xmlns="http://www.w3.org/2000/svg"/>',
    'robots.txt': launch ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n',
    'sitemap.xml': `<urlset>${['', 'zh/', 'about/'].map(p => `<url><loc>${mode === 'preview' ? 'https://theleochai.github.io' : origin}${base}${p}</loc></url>`).join('')}</urlset>`,
    'rss.xml': '<rss><channel></channel></rss>',
    'llms.txt': `# Leo Chai\n\n> Leo Chai is a software engineer working on AI systems and agent automation.\n`,
  }
  const dir = mkdtempSync(join(temp, 'site-'))
  for (const [name, content] of Object.entries(files)) write(dir, name, content)
  return dir
}

function write(dir, name, content) {
  mkdirSync(dirname(join(dir, name)), { recursive: true })
  writeFileSync(join(dir, name), content)
}

// Copy the good site, apply one edit and return the problems each check reports.
function problemsAfter(mode, edit) {
  const dir = goodSite(mode)
  edit(dir)
  return Object.fromEntries(runChecks(dir, mode).map(({ name, problems }) => [name, problems]))
}

const named = prefix => checks.find(c => c.name.startsWith(prefix)).name

test('a good site passes every check in every mode', () => {
  for (const mode of ['preview', 'root', 'launch']) {
    for (const [name, problems] of Object.entries(problemsAfter(mode, () => {}))) assert.deepEqual(problems, [], `${mode}: ${name}`)
  }
})

const bad = [
  ['internal links', 'preview', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, body: '<h1>About</h1><a href="/leochai-website/missing/">x</a>' })), /missing\/ does not exist/],
  ['internal links', 'preview', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, body: '<h1>About</h1><a href="/about/">no base</a>' })), /outside \/leochai-website\//],
  ['internal links', 'root', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, body: '<h1>About</h1><a href="/#nope">x</a>' })), /missing id "nope"/],
  ['internal links', 'root', dir => write(dir, '_astro/a.css', 'a{background:url(/gone.png)}'), /gone\.png/],
  ['no duplicate ids', 'root', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, body: '<h1 id="a">x</h1><p id="a"></p>' })), /id="a"/],
  ['every page', 'root', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, body: '<h1>x</h1><img src="/x.png">' })), /no alt attribute/],
  ['every page', 'root', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, title: '' })), /empty <title>/],
  ['every page', 'root', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, body: '<h1>x</h1><iframe src="/"></iframe>' })), /no title/],
  ['every page', 'root', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, body: '<h1>x</h1><a href="/"></a>' })), /no accessible name/],
  ['every page', 'root', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, body: '<p>no heading</p>' })), /0 <h1>/],
  ['weight budget', 'root', dir => write(dir, 'big.png', 'x'.repeat(600_000)) || write(dir, 'index.html', page({ path: '/', home: true, noindex: true, body: '<h1>Leo</h1><img alt="" src="/big.png">' })), /over the 500000 budget/],
  ['weight budget', 'root', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, head: '<script type="module" src="/m.js"></script>' })) || write(dir, 'm.js', 'import"./n.js"') || write(dir, 'n.js', 'x'.repeat(900_000)), /over the 800000 budget/],
  ['indexing', 'preview', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, noindex: false })), /missing <meta name="robots"/],
  ['indexing', 'preview', dir => write(dir, 'robots.txt', 'User-agent: *\nAllow: /\n'), /Disallow: \//],
  ['indexing', 'launch', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, noindex: true })), /noindex in a launch build/],
  ['indexing', 'launch', dir => write(dir, 'robots.txt', 'User-agent: *\nDisallow: /\n'), /must allow crawling/],
  ['canonical', 'root', dir => write(dir, 'about/index.html', page({ path: '/other/', alternate: false })), /does not point at this page/],
  ['canonical', 'root', dir => write(dir, 'index.html', page({ path: '/', home: true }).replace(/<link rel="alternate"[^>]*>/g, '')), /no hreflang/],
  ['canonical', 'root', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false }).replace('{"@context"', '{@context')), /does not parse/],
  ['canonical', 'root', dir => write(dir, 'index.html', page({ path: '/', home: true }).replace('Software engineer', 'Chef')), /software engineer/],
  ['canonical', 'root', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false }).replace('<html lang="en">', '<html lang="zh-Hans">')), /does not match the URL/],
  ['sitemap', 'root', dir => write(dir, 'sitemap.xml', '<urlset><url><loc>https://www.leochai.com/</loc></url><url><loc>https://www.leochai.com/zh/</loc></url></urlset>'), /missing \/about\/index\.html/],
  ['sitemap', 'root', dir => write(dir, 'rss.xml', '<rss><item><link>https://www.leochai.com/gone/</link></item></rss>'), /rss\.xml/],
  ['sitemap', 'root', dir => write(dir, 'llms.txt', '# Leo Chai\n\n> Leo is a chef.\n'), /software engineer/],
  ['sitemap', 'root', dir => write(dir, 'markdown/x.md', '# X\n\n[Web](https://www.leochai.com/gone/)\n'), /markdown\/x\.md/],
  ['Markdown versions', 'root', dir => write(dir, 'markdown/x.md', '# X\n\n<figure class="flow"><dl><dt>a</dt></dl></figure>\n'), /markdown\/x\.md: contains raw HTML <figure/],
  ['Markdown versions', 'root', dir => write(dir, 'markdown/x.md', '# X\n\nA chart <svg viewBox="0 0 1 1"></svg>\n'), /contains raw HTML <svg/],
  ...[
    ['a private IP address', 'ip: 192.168.1.20'],
    ['a private IP address', 'host 10.0.0.5:8080'],
    ['a local file path', 'C:\\Users\\someone\\file.txt'],
    ['a local file path', 'F:/Github/leochai-website-backend/x'],
    ['a private name', `Meet ${privateNames[0]} the character`],
    ['an API key', 'const k="sk-abcdefghijklmnopqrstuvwxyz123456"'],
    ['an API key', 'ghp_' + 'a'.repeat(36)],
    ['a private key', '-----BEGIN RSA PRIVATE KEY-----'],
    ['a hard-coded secret', 'apiKey: "abcdef1234567890xyz"'],
    ['a local hostname', 'http://localhost:8787/chat'],
  ].map(([what, text]) => ['privacy', 'root', dir => write(dir, 'about/index.html', page({ path: '/about/', alternate: false, body: `<h1>x</h1><p>${text}</p>` })), new RegExp('found ' + what.replace(/[()"]/g, '.').replace('an API key', 'an API key or token').replace('an? ', ''))]),
]

for (const [prefix, mode, edit, expected] of bad) {
  test(`${prefix} check fails on a bad ${mode} site: ${expected}`, () => {
    const problems = problemsAfter(mode, edit)[named(prefix)]
    assert.ok(problems.some(p => expected.test(p)), `expected ${expected}, got ${JSON.stringify(problems)}`)
  })
}
