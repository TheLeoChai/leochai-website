// The adapter against a real local HTTP server (tests/ask/mock-server.mjs), with no fetch mocking.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { loadAdapter } from './load.mjs'
import { startMock } from './mock-server.mjs'

let mock
let adapter
before(async () => {
  mock = await startMock()
  adapter = await loadAdapter({ PUBLIC_CHAT_ENDPOINT: mock.url })
})
after(() => mock.close())

const ask = (content, options = {}) =>
  adapter.sendMessage([{ role: 'user', content }], { signal: new AbortController().signal, ...options })
const collect = async stream => { let out = ''; for await (const chunk of stream) out += chunk; return out }

test('streams a reply whose chunks split a multi-byte character', async () => {
  assert.equal(await collect(ask('hi')), 'You said: hi 世界')
  assert.equal(mock.requests.at(-1).headers['content-type'], 'application/json')
  assert.equal(mock.requests.at(-1).headers.accept, 'text/plain')
  assert.equal(mock.requests.at(-1).headers.cookie, undefined)
})

test('maps endpoint failures to error kinds', async () => {
  const cases = [['429', 'rate-limited', 7], ['500', 'server'], ['html', 'bad-response'], ['empty', 'bad-response']]
  for (const [content, kind, retryAfterSeconds] of cases) {
    const error = await collect(ask(content)).catch(e => e)
    assert.equal(error.kind, kind, content)
    assert.equal(error.detail.retryAfterSeconds, retryAfterSeconds)
    assert.ok(!error.message.includes('internal detail'))
  }
})

test('times out on a server that never answers or goes silent mid-reply', async () => {
  await assert.rejects(collect(ask('hang', { connectTimeoutMs: 100 })), { kind: 'timeout' })
  const seen = []
  const error = await (async () => {
    try { for await (const chunk of ask('stall', { idleTimeoutMs: 100 })) seen.push(chunk) } catch (e) { return e }
  })()
  assert.deepEqual(seen, ['Started. '])
  assert.equal(error.kind, 'timeout')
})

test('a dropped connection mid-reply is a network error', async () => {
  const seen = []
  const error = await (async () => {
    try { for await (const chunk of ask('drop')) seen.push(chunk) } catch (e) { return e }
  })()
  assert.equal(error.kind, 'network')
})

test('aborting mid-reply stops the request on the server', async () => {
  const controller = new AbortController()
  const stream = adapter.sendMessage([{ role: 'user', content: 'stall' }], { signal: controller.signal })
  assert.equal((await stream.next()).value, 'Started. ')
  const pending = stream.next()
  controller.abort()
  await assert.rejects(pending, { name: 'AbortError' })
  for (let i = 0; i < 50 && !mock.requests.at(-1).closed; i++) await new Promise(r => setTimeout(r, 20))
  assert.equal(mock.requests.at(-1).closed, true)
})

test('an unreachable endpoint is a network error', async () => {
  const closed = await startMock()
  const { url } = closed
  await closed.close()
  const { sendMessage } = await loadAdapter({ PUBLIC_CHAT_ENDPOINT: url })
  await assert.rejects(sendMessage([{ role: 'user', content: 'hi' }], { signal: new AbortController().signal }).next(), { kind: 'network' })
})

test('the mock answers CORS preflight and rejects malformed bodies', async () => {
  const preflight = await fetch(mock.url, { method: 'OPTIONS', headers: { Origin: 'https://www.leochai.com', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' } })
  assert.equal(preflight.status, 204)
  assert.equal(preflight.headers.get('access-control-allow-origin'), 'https://www.leochai.com')
  assert.match(preflight.headers.get('access-control-allow-headers'), /content-type/i)
  const bad = await fetch(mock.url, { method: 'POST', body: '{"messages":"no"}' })
  assert.equal(bad.status, 400)
})
