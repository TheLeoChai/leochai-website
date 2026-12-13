import { chromium } from 'playwright-core'
import { mkdir, readFile, stat } from 'node:fs/promises'
import assert from 'node:assert/strict'
import path from 'node:path'

const prefix = process.argv.includes('--preview') ? '/leochai-website/' : '/'
const origin = 'http://localhost'
const output = '.review/home'
await mkdir('.review/home',{recursive:true})
await mkdir(output,{recursive:true})
assert.equal((await readFile('site/CNAME','utf8')).trim(),'leochai.com')
await stat('site/.nojekyll')
const server = await chromium.launchServer({channel:'msedge', headless:true, host:'127.0.0.1', args:['--disable-background-mode','--disable-gpu']})
const browser = await chromium.connect(server.wsEndpoint())
try {
  for (const [width,height,js=true] of [[390,844],[768,1024],[1440,900],[320,680,false]]) {
    const page = await browser.newPage({ viewport:{width,height}, reducedMotion:width===1440?'no-preference':'reduce', javaScriptEnabled:js })
    const errors = []
    let bytes = 0
    page.on('pageerror', e=>errors.push(e.message))
    page.on('console', msg=>{if(msg.type()==='error') errors.push(msg.text())})
    await page.route('**/*',async route=>{
      const url = new URL(route.request().url())
      try {
        assert.equal(url.origin,origin)
        assert.ok(url.pathname.startsWith(prefix))
        const file = path.resolve('site',url.pathname.slice(prefix.length) + (url.pathname.endsWith('/') ? 'index.html' : ''))
        assert.ok(file.startsWith(path.resolve('site')+path.sep))
        bytes += (await stat(file)).size
        await route.fulfill({path:file})
      } catch { errors.push(url.href); await route.abort() }
    })
    for (const locale of ['','zh/']) {
      bytes = 0
      await page.goto(origin+prefix+locale)
      await page.evaluate(()=>document.fonts.ready)
      await page.evaluate(()=>Promise.all(Array.from(document.images, img => {
        img.loading='eager'
        return img.decode()
      })))
      console.log(width,locale || 'en',bytes)
      assert.ok(bytes<500000)
      assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex')
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://www.leochai.com/'+locale)
      assert.equal(await page.locator('nav a').count(),6)
      assert.equal(await page.locator('h1').count(),1)
      assert.deepEqual(await page.locator('main section[aria-labelledby]').evaluateAll(list => list.map(el => el.getAttribute('aria-labelledby'))),
        ['gate','openprojects','ai-society','peak','mcp-browser','work','education','skills','personal','contact'])
      assert.equal(await page.locator('.gate li').count(),5)
      assert.equal(await page.locator('section[aria-labelledby=work] h3').count(),5)
      assert.ok(await page.locator('main a[href*="/projects/openprojects/"]').count())
      assert.equal(await page.locator('a[href^="mailto:"]').count(),2)
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
      if(js) {
        const name = (locale?'zh-':'')+width+'.png'
        await page.screenshot({path:output+'/opening-'+name})
        await page.screenshot({fullPage:true,path:output+'/'+name})
      }
      if(width===390) {
        await page.keyboard.press('Tab')
        assert.ok(await page.locator('.skip:focus-visible').count())
        for(const link of await page.locator('a[href]').evaluateAll(a=>a.map(x=>x.getAttribute('href')))){
          if(link.startsWith('#')) assert.equal(await page.locator(link).count(),1)
          else if(!/^(https:|mailto:)/.test(link)) {
            assert.ok(link.startsWith(prefix))
            await stat('site/'+link.slice(prefix.length)+'index.html')
          }
        }
      }
      if(js) {
        // Home is plain HTML; with script on it must read the same. The gate list stays visible.
        assert.ok(await page.locator('.gate').isVisible())
      }
      assert.deepEqual(errors,[])
    }
    await page.close()
  }
  console.log("All Home checks passed")
} finally {
  // Close only this isolated browser. Bound shutdown if Edge holds the pipe open.
  const stop = setTimeout(() => server.process().kill(), 3000)
  try { await server.close() } finally { clearTimeout(stop) }
}
