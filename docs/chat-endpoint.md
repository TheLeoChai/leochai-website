# Chat endpoint contract

The Ask me page talks to one HTTP endpoint through `src/features/ask/adapter.ts`. Set `PUBLIC_CHAT_ENDPOINT` to its URL at build time and the page switches from "not connected" to live chat. Leave it unset and the page says chat is not connected and offers the contact email. It never shows invented replies.

```sh
PUBLIC_CHAT_ENDPOINT=https://chat.example.com/ask npm run build
```

Anything starting with `PUBLIC_` is written into the built JavaScript. The URL is therefore public.

## Request

`POST` to the endpoint with `Content-Type: application/json`. The browser sends no cookies or credentials.

```json
{ "messages": [
  { "role": "user", "content": "How does Leo automate work with AI agents?" },
  { "role": "assistant", "content": "…earlier reply…" },
  { "role": "user", "content": "Which languages has Leo used?" }
] }
```

`messages` holds the whole conversation so far, oldest first, ending with a `user` message. `role` is `user` or `assistant`. The server keeps no session state.

## Response

Success is any 2xx status with `Content-Type: text/plain` (a charset parameter is fine) and the reply as raw UTF-8 text, written as it is generated and ended by closing the response normally. Chunk boundaries mean nothing, and may fall inside a multi-byte character. There is no framing, no JSON and no `data:` prefix. An empty or whitespace-only reply counts as an error.

Anything else is a failure. The adapter never shows the response body of a failure to the visitor, so put nothing the visitor should read in it.

| Server does | Adapter error `kind` |
|---|---|
| 429, optional `Retry-After` (seconds or HTTP date) | `rate-limited`, `detail.retryAfterSeconds` |
| other 5xx | `server` |
| other non-2xx | `rejected` |
| 2xx but not `text/plain`, invalid UTF-8, or empty | `bad-response` |
| no headers within 30 s, or no new text for 30 s | `timeout` |
| connection fails or drops mid-reply | `network` |

The adapter itself reports `not-configured` (no endpoint), `offline` (the browser says it has no connection) and, for the visitor pressing Stop or leaving the page, rejects with the signal's `AbortError`, which is not a `ChatError`. Abort closes the connection, so the server should stop generating when the request closes.

## Interface

```ts
sendMessage(messages: Message[], { signal, connectTimeoutMs?, idleTimeoutMs? }): AsyncGenerator<string>
isChatConfigured(): boolean
class ChatError extends Error { kind: ChatErrorKind; detail: { status?: number; retryAfterSeconds?: number } }
```

## CORS

The page runs on `https://www.leochai.com` (and the draft on `https://theleochai.github.io`). The endpoint is on another origin, and a JSON body forces a preflight. The server must answer:

```
OPTIONS  → 204
Access-Control-Allow-Origin: https://www.leochai.com      (echo the request Origin if it is on your allow list)
Access-Control-Allow-Methods: POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
Access-Control-Max-Age: 600
Vary: Origin
```

and send on every POST response, including errors:

```
Access-Control-Allow-Origin: <same origin>
Access-Control-Expose-Headers: Retry-After
```

Without `Expose-Headers`, the browser hides `Retry-After` from the page. Do not send `Access-Control-Allow-Credentials`. Disable proxy buffering on the streaming route (`X-Accel-Buffering: no` for nginx) or the reply arrives in one piece.

## No secrets in the browser

The endpoint URL and everything the page sends are visible to anyone. The model key, Hermes credentials and system prompt live on the server behind the endpoint and never in `PUBLIC_*` variables. CORS only stops other websites from calling the endpoint from a browser. It does not stop `curl`, so rate-limit by IP, cap message count and length, and set a spend limit on the server side.

## Try it

Start the local stand-in and point a dev build at it.

```sh
node tests/ask/mock-server.mjs 8787
PUBLIC_CHAT_ENDPOINT=http://127.0.0.1:8787/chat npm run dev
```

Streaming request, then the preflight:

```sh
curl -N -X POST http://127.0.0.1:8787/chat \
  -H 'Content-Type: application/json' -H 'Origin: https://www.leochai.com' \
  -d '{"messages":[{"role":"user","content":"Hello"}]}'

curl -i -X OPTIONS http://127.0.0.1:8787/chat \
  -H 'Origin: https://www.leochai.com' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type'
```

The stand-in streams `You said: Hello 世界`. Send the message `429`, `500`, `html`, `empty`, `hang`, `stall` or `drop` to see each failure. `npm test` runs the adapter against it.
