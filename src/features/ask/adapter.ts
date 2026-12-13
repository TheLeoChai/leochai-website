export type Message = {
  role: 'user' | 'assistant';
  content: string;
};

/** Why a chat request failed. Caller aborts are not a ChatError; they reject with the signal's AbortError. */
export type ChatErrorKind =
  | 'not-configured' // PUBLIC_CHAT_ENDPOINT is empty
  | 'offline' // the browser reports no connection
  | 'network' // fetch failed or the connection dropped mid-reply
  | 'timeout' // no response or no new text within the time limit
  | 'rate-limited' // HTTP 429
  | 'server' // HTTP 5xx
  | 'rejected' // any other non-2xx status
  | 'bad-response'; // 2xx, but not a non-empty UTF-8 text stream

export class ChatError extends Error {
  kind: ChatErrorKind;
  detail: { status?: number; retryAfterSeconds?: number };
  constructor(kind: ChatErrorKind, message: string, detail: { status?: number; retryAfterSeconds?: number } = {}) {
    super(message);
    this.name = 'ChatError';
    this.kind = kind;
    this.detail = detail;
  }
}

export type SendOptions = {
  signal: AbortSignal;
  /** Time to wait for the response headers. Default 30000. */
  connectTimeoutMs?: number;
  /** Longest silence between chunks once the reply has started. Default 30000. */
  idleTimeoutMs?: number;
};

export const isChatConfigured = () => Boolean(import.meta.env.PUBLIC_CHAT_ENDPOINT?.trim());

function retryAfter(value: string | null) {
  if (!value) return undefined;
  const seconds = /^\d+$/.test(value.trim()) ? Number(value) : (Date.parse(value) - Date.now()) / 1000;
  return Number.isFinite(seconds) ? Math.max(0, Math.ceil(seconds)) : undefined;
}

function failure(status: number, headers: Headers) {
  if (status === 429) {
    return new ChatError('rate-limited', 'Chat is busy (HTTP 429).', { status, retryAfterSeconds: retryAfter(headers.get('Retry-After')) });
  }
  const kind = status >= 500 ? 'server' : 'rejected';
  return new ChatError(kind, `Chat request failed (HTTP ${status}).`, { status });
}

/**
 * POST to PUBLIC_CHAT_ENDPOINT with application/json and { messages: Message[] }.
 * Return a 2xx response with Content-Type: text/plain; charset=utf-8 and stream
 * the reply as raw UTF-8. Clean EOF ends the reply. Chunks have no semantic
 * boundaries. Non-2xx bodies are ignored; the status picks the error kind.
 * See docs/chat-endpoint.md for CORS and the full contract. The client sends no
 * credentials. Every failure rejects iteration with a ChatError; a caller abort
 * rejects with the signal's own AbortError.
 */
export async function* sendMessage(
  messages: Message[],
  { signal, connectTimeoutMs = 30_000, idleTimeoutMs = 30_000 }: SendOptions,
): AsyncGenerator<string> {
  signal.throwIfAborted();
  const endpoint = import.meta.env.PUBLIC_CHAT_ENDPOINT?.trim();
  if (!endpoint) throw new ChatError('not-configured', 'Chat is not connected.');
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new ChatError('offline', 'You are offline.');
  }

  const request = new AbortController();
  const forward = () => request.abort(signal.reason);
  signal.addEventListener('abort', forward, { once: true });
  let timedOut = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const arm = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(() => { timedOut = true; request.abort(); }, ms);
  };

  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  let reachedEnd = false;
  try {
    arm(connectTimeoutMs);
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/plain' },
      credentials: 'omit',
      body: JSON.stringify({ messages }),
      signal: request.signal,
    });
    reader = response.body?.getReader();
    if (!response.ok) throw failure(response.status, response.headers);
    const mediaType = response.headers.get('Content-Type')?.split(';', 1)[0]?.trim().toLowerCase();
    if (!reader || mediaType !== 'text/plain') {
      throw new ChatError('bad-response', 'Chat endpoint did not return a text stream.');
    }

    const decoder = new TextDecoder('utf-8', { fatal: true });
    let replied = false;
    while (!reachedEnd) {
      arm(idleTimeoutMs);
      const result = await reader.read();
      reachedEnd = result.done;
      let chunk: string;
      try {
        chunk = decoder.decode(result.value, { stream: !reachedEnd });
      } catch {
        throw new ChatError('bad-response', 'Chat reply was not valid UTF-8.');
      }
      clearTimeout(timer);
      if (chunk.trim()) replied = true;
      if (chunk) yield chunk;
    }
    if (!replied) throw new ChatError('bad-response', 'Chat reply was empty.');
  } catch (error) {
    if (signal.aborted) throw signal.reason;
    if (timedOut) throw new ChatError('timeout', 'Chat took too long to answer.');
    if (error instanceof ChatError) throw error;
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    throw new ChatError(offline ? 'offline' : 'network', 'Could not reach the chat service.');
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', forward);
    if (reader) {
      if (!reachedEnd) await reader.cancel().catch(() => {});
      reader.releaseLock();
    }
  }
}
