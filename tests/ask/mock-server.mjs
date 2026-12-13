// A local stand-in for the chat endpoint described in docs/chat-endpoint.md.
// Run `node tests/ask/mock-server.mjs [port]` and set PUBLIC_CHAT_ENDPOINT to the printed URL.
// The last user message picks the behaviour; anything else echoes it back in three chunks.
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'

const pause = ms => new Promise(resolve => setTimeout(resolve, ms))
const allowedOrigins = ['https://www.leochai.com', 'https://theleochai.github.io']

export async function startMock(port = 0) {
  const requests = []
  const server = createServer(async (req, res) => {
    const origin = req.headers.origin
    const cors = {
      ...(allowedOrigins.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin ?? '') ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}),
      'Access-Control-Expose-Headers': 'Retry-After',
    }
    if (req.method === 'OPTIONS') {
      return res.writeHead(204, { ...cors, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' }).end()
    }
    if (req.method !== 'POST') return res.writeHead(405, { ...cors, Allow: 'POST, OPTIONS' }).end()
    let body = ''
    for await (const part of req) body += part
    let messages
    try {
      messages = JSON.parse(body).messages
      if (!Array.isArray(messages) || !messages.length || !messages.every(m => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string')) throw new Error()
    } catch {
      return res.writeHead(400, cors).end('Expected {"messages":[{"role":"user","content":"..."}]}')
    }
    requests.push({ headers: req.headers, messages })
    res.on('close', () => { requests.at(-1).closed = true })
    const text = messages.at(-1).content
    if (text === '429') return res.writeHead(429, { ...cors, 'Retry-After': '7' }).end()
    if (text === '500') return res.writeHead(500, cors).end('internal detail that must not reach the page')
    if (text === 'html') return res.writeHead(200, { ...cors, 'Content-Type': 'text/html' }).end('<html>')
    if (text === 'hang') return
    res.writeHead(200, { ...cors, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' })
    if (text === 'empty') return res.end()
    if (text === 'stall') { res.write('Started. '); return }
    if (text === 'drop') { res.write('Half a reply'); await pause(20); return res.destroy() }
    const reply = Buffer.from('You said: ' + text + ' 世界')
    for (const part of [reply.subarray(0, 5), reply.subarray(5, 14), reply.subarray(14)]) {
      res.write(part) // chunk boundaries can split a multi-byte character
      await pause(20)
    }
    res.end()
  })
  await new Promise(resolve => server.listen(port, '127.0.0.1', resolve))
  return {
    url: `http://127.0.0.1:${server.address().port}/chat`,
    requests,
    close: () => { server.closeAllConnections(); return new Promise(resolve => server.close(resolve)) },
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const mock = await startMock(Number(process.argv[2]) || 8787)
  console.log('Mock chat endpoint:', mock.url)
}
