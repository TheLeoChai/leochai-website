import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadAdapter } from './load.mjs'

const endpoint = 'https://example.test/chat'
const messages = [
  { role: 'user', content: 'Hello' },
  { role: 'assistant', content: 'Hi' },
  { role: 'user', content: 'What do you build?' },
]
const text = { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
const { sendMessage } = await loadAdapter({ PUBLIC_CHAT_ENDPOINT: ` ${endpoint} ` })
// A body that errors when the request is aborted, as a real fetch body does.
function body(initial, pulled) {
  let stream
  const source = new ReadableStream({
    start(controller) { stream = controller; if (initial) controller.enqueue(new TextEncoder().encode(initial)) },
    pull: pulled,
  }, { highWaterMark: 0 })
  return { source, wire: (_url, init) => {
    init.signal.addEventListener('abort', () => stream.error(init.signal.reason))
    return Promise.resolve(new Response(source, text))
  } }
}
const failure = async stream => { try { for await (const _ of stream); } catch (e) { return e } }
const run = (options = {}) => sendMessage(messages, { signal: new AbortController().signal, ...options })

test('posts the conversation and yields UTF-8 text before EOF', async (t) => {
  const { signal } = new AbortController()
  const { readable, writable } = new TransformStream()
  const writer = writable.getWriter()
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(readable, text))
  const stream = sendMessage(messages, { signal })
  const bytes = new TextEncoder().encode('Hi 世界')

  const first = stream.next()
  await writer.write(bytes.subarray(0, 4))
  assert.deepEqual(await first, { value: 'Hi ', done: false })
  const second = stream.next()
  await writer.write(bytes.subarray(4))
  assert.deepEqual(await second, { value: '世界', done: false })
  await writer.close()
  assert.deepEqual(await stream.next(), { value: undefined, done: true })

  const [url, init] = fetch.mock.calls[0].arguments
  assert.equal(url, endpoint)
  assert.deepEqual({ ...init, signal: undefined }, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/plain' },
    credentials: 'omit',
    body: JSON.stringify({ messages }),
    signal: undefined,
  })
  assert.equal(readable.locked, false)
})

test('reports an unconfigured endpoint without fetching', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch')
  for (const config of [{}, { PUBLIC_CHAT_ENDPOINT: '  ' }]) {
    const adapter = await loadAdapter(config)
    assert.equal(adapter.isChatConfigured(), false)
    const stream = adapter.sendMessage(messages, { signal: new AbortController().signal })
    await assert.rejects(stream.next(), { name: 'ChatError', kind: 'not-configured' })
  }
  assert.equal(fetch.mock.callCount(), 0)
})

test('classifies HTTP errors, wrong media types, bad bodies and Retry-After', async (t) => {
  const cases = [
    [new Response('server detail', { status: 429, headers: { 'Retry-After': '12' } }), 'rate-limited', { status: 429, retryAfterSeconds: 12 }],
    [new Response(null, { status: 429 }), 'rate-limited', { status: 429, retryAfterSeconds: undefined }],
    [new Response('boom', { status: 503 }), 'server', { status: 503 }],
    [new Response('no', { status: 403 }), 'rejected', { status: 403 }],
    [new Response('<html>', { headers: { 'Content-Type': 'text/html' } }), 'bad-response'],
    [new Response(null, { status: 204 }), 'bad-response'],
    [new Response('   ', text), 'bad-response'],
    [new Response(new Uint8Array([0xff, 0xfe]), text), 'bad-response'],
  ]
  const fetch = t.mock.method(globalThis, 'fetch')
  for (const [response, kind, detail] of cases) {
    fetch.mock.mockImplementation(async () => response)
    const error = await failure(run())
    assert.equal(error.name, 'ChatError')
    assert.equal(error.kind, kind)
    assert.ok(!error.message.includes('server detail'))
    if (detail) assert.deepEqual(error.detail, detail)
    assert.equal(response.body?.locked ?? false, false)
  }
})

test('an HTTP-date Retry-After becomes seconds from now', async (t) => {
  const date = new Date(Date.now() + 30_000).toUTCString()
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 429, headers: { 'Retry-After': date } }))
  const error = await run().next().catch(e => e)
  assert.ok(error.detail.retryAfterSeconds >= 28 && error.detail.retryAfterSeconds <= 30)
})

test('propagates abort before fetch and during a pending read', async (t) => {
  const controller = new AbortController()
  let markReading
  const reading = new Promise((resolve) => { markReading = resolve })
  const { source, wire } = body('', markReading)
  const fetch = t.mock.method(globalThis, 'fetch', wire)

  const pendingRead = sendMessage(messages, { signal: controller.signal }).next()
  await reading
  controller.abort()
  await assert.rejects(pendingRead, { name: 'AbortError' })
  assert.equal(source.locked, false)
  await assert.rejects(sendMessage(messages, { signal: controller.signal }).next(), { name: 'AbortError' })
  assert.equal(fetch.mock.callCount(), 1)
})

test('aborting while fetch is pending is an AbortError, not a ChatError', async (t) => {
  const controller = new AbortController()
  t.mock.method(globalThis, 'fetch', (_url, init) => new Promise((_, reject) =>
    init.signal.addEventListener('abort', () => reject(init.signal.reason))))
  const pending = sendMessage(messages, { signal: controller.signal }).next()
  controller.abort()
  await assert.rejects(pending, { name: 'AbortError' })
})

test('times out waiting for headers and for a silent stream', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', (_url, init) => new Promise((_, reject) =>
    init.signal.addEventListener('abort', () => reject(init.signal.reason))))
  await assert.rejects(run({ connectTimeoutMs: 20 }).next(), { name: 'ChatError', kind: 'timeout' })

  fetch.mock.mockImplementation(body('start').wire)
  const stream = run({ idleTimeoutMs: 20 })
  assert.deepEqual(await stream.next(), { value: 'start', done: false })
  await assert.rejects(stream.next(), { name: 'ChatError', kind: 'timeout' })
})

test('reports offline, with or without a failed fetch', async (t) => {
  const online = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const setOnline = value => Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { onLine: value } })
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('fetch failed') })
  try {
    setOnline(false)
    await assert.rejects(run().next(), { kind: 'offline' })
    assert.equal(fetch.mock.callCount(), 0)
    setOnline(true)
    await assert.rejects(run().next(), { kind: 'network' })
  } finally {
    Object.defineProperty(globalThis, 'navigator', online)
  }
})

test('cancels the body if the caller stops iteration early', async (t) => {
  const cancel = t.mock.fn()
  const body = new ReadableStream({
    start(stream) { stream.enqueue(new TextEncoder().encode('partial')) },
    cancel,
  })
  t.mock.method(globalThis, 'fetch', async () => new Response(body, text))

  const stream = run()
  assert.deepEqual(await stream.next(), { value: 'partial', done: false })
  await stream.return()
  assert.equal(cancel.mock.callCount(), 1)
  assert.equal(body.locked, false)
})
