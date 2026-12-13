import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFile, mkdir, readdir } from 'node:fs/promises'
import { extname } from 'node:path'
import assert from 'node:assert/strict'

const base = process.argv.includes('--preview') ? '/leochai-website/' : '/'
const mime = {'.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.webp':'image/webp','.svg':'image/svg+xml','.html':'text/html; charset=utf-8'}
const server = createServer(async (req,res) => {
  const path = new URL(req.url,'http://localhost').pathname
  if (!path.startsWith(base) || path.includes('..')) return res.writeHead(404).end()
  const file = 'site/' + path.slice(base.length) + (path.endsWith('/') ? 'index.html' : '')
  try {
    const data = await readFile(file)
    res.writeHead(200,{'Content-Type':mime[extname(file)] || 'application/octet-stream'}).end(data)
  } catch { res.writeHead(404).end() }
})
await mkdir('.review',{recursive:true})
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
const url = 'http://127.0.0.1:' + server.address().port + base
let browser, owner
try {
  owner = await chromium.launchServer({channel:process.env.BROWSER_CHANNEL || 'chrome',headless:true,args:["--disable-gpu","--disable-extensions","--no-proxy-server"],timeout:20000})
  browser = await chromium.connect(owner.wsEndpoint())
  const errors = []
  for (const js of [true,false]) {
    const page = await browser.newPage({javaScriptEnabled:js,reducedMotion:'reduce'})
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => {if(m.type()==='error') errors.push(m.text())})
    page.on('response', r => {if(r.status()>=400) errors.push(r.url())})
    for (const lang of ['','zh/']) {
      const root = url + lang + 'projects/'
      const ids = (await readdir('site/'+lang+'projects',{withFileTypes:true})).filter(d=>d.isDirectory() && d.name!=='split-alice').map(d=>d.name)
      for (const width of [1440,1000,768,390]) {
        await page.setViewportSize({width,height:960})
        const pages = js && base==='/' && !process.argv.includes('--quick') ? ids : ['openprojects','peak','ai-society']
        for (const id of ['',...pages]) {
          const response = await page.goto(root + (id ? id+'/' : ''))
          assert.equal(response.status(),200)
          await page.evaluate(()=>document.fonts.ready)
          assert.equal(await page.locator('h1').count(),1)
          assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),page.url()+' '+width)
          const shot = async suffix => page.screenshot({path:'.review/'+(lang?'zh':'en')+'-'+(id||'projects')+'-'+width+suffix+'.png'})
          if (base==='/' && (!id || ['openprojects','peak','ai-society'].includes(id)) && (js || width===390 && !id)) await shot(js?'':'-static')
          if (id) {
            if (id === 'ai-society') {
              assert.equal(await page.locator('figure.flow').count(),11)
              if (js && base==='/' && !lang) {
                await page.locator('figure.flow').first().evaluate(el => el.scrollIntoView({block:'center'}))
                await shot('-flow')
              }
            }
            if (id==='openprojects') {
              assert.equal(await page.locator('#build-log article').count(),3)
              if (js && base==='/' && !lang) {
                await page.locator('#build-log').evaluate(el => el.scrollIntoView())
                await shot('-log')
              }
            }
            continue
          }
          const count = await page.locator('.catalog li').count()
          assert(count >= 26)
          assert.match(await page.locator('.catalog a').first().getAttribute('href'),/openprojects\/$/)
          assert.equal(await page.locator('.sequence').isVisible(),js)
          if (!js) continue
          for (const type of ['hardware','software','web','ai']) {
            const key = page.locator('[data-filter="'+type+'"]')
            await key.focus()
            await page.keyboard.press('Space')
            assert.equal(await key.getAttribute('aria-pressed'),'true')
            assert(await page.locator('.catalog li:visible').count()>0)
            assert.equal(await page.locator('.catalog li:visible:not([data-types~="'+type+'"])').count(),0)
          }
          await page.locator('select').focus()
          await page.keyboard.press('End')
          await page.keyboard.press('Enter')
          assert.equal(await page.locator('select').inputValue(),'old')
          assert(!/openprojects/.test(await page.locator('.catalog li:visible a').first().getAttribute('href')))
          if(width===1440){
            await page.locator('[data-step="-1"]').focus()
            await page.keyboard.press('Enter')
            assert(!/openprojects/.test(await page.locator('.selection').getAttribute('href')))
            if(base==='/') await shot('-solo')
            await page.locator('.beats a:not([inert])').first().focus()
            await page.keyboard.press('Enter')
            await page.waitForURL(root+'*/')
          }
        }
        console.log(base,lang||'en',width,js?'JS':'static',pages.length,'detail pages passed')
      }
    }
    await page.close()
  }
  assert.deepEqual(errors,[])
} finally {
  server.close()
  server.closeAllConnections()
  await browser?.close()
  if (owner) {
    const timer = setTimeout(() => owner.process().kill(), 3000)
    try { await owner.close() } finally { clearTimeout(timer) }
  }
}
