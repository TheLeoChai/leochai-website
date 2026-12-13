import { useEffect, useRef, useState } from 'react'
import type { Lang } from '../../lib/routes'
import { ChatError, sendMessage, type ChatErrorKind, type Message } from './adapter'

type Failure = { kind: ChatErrorKind, wait?: number }
type Phase = 'idle' | 'sending' | 'streaming' | 'stopped' | 'error' | 'complete'

function explain({ kind, wait }: Failure, zh: boolean): string {
  switch (kind) {
    case 'not-configured': return zh ? '聊天服务还没有接通。' : 'Chat isn’t connected yet.'
    case 'offline': return zh ? '回答完成前网络断开了。' : 'You went offline before the reply finished.'
    case 'network': return zh ? '与聊天服务的连接中断了。' : 'The connection to chat was lost.'
    case 'timeout': return zh ? '等了太久，没有收到新的回答。' : 'The reply took too long, so I stopped waiting.'
    case 'rate-limited': {
      if (!wait) return zh ? '现在提问的人太多，请稍后再试。' : 'Chat is getting too many questions. Try again shortly.'
      const minutes = Math.ceil(wait / 60)
      if (zh) return `现在提问的人太多，请在 ${wait < 60 ? `${wait} 秒` : `${minutes} 分钟`}后再试。`
      const [count, unit] = wait < 60 ? [wait, 'second'] : [minutes, 'minute']
      return `Chat is getting too many questions. Try again in ${count} ${unit}${count === 1 ? '' : 's'}.`
    }
    case 'server': return zh ? '聊天服务出了问题，不是你的提问有误。' : 'Something went wrong on the chat server. Your question was fine.'
    case 'rejected': return zh ? '聊天服务没有接受这个问题。可以改一改或缩短后再发送。' : 'Chat didn’t accept that question. Try changing or shortening it.'
    case 'bad-response': return zh ? '聊天服务的回答无法读取。' : 'Chat sent back a reply I couldn’t read.'
  }
}

export default function Chat({ lang }: { lang: Lang }) {
  const zh = lang === 'zh'
  const [history, setHistory] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [partial, setPartial] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [failure, setFailure] = useState<Failure>({ kind: 'network' })
  const [offline, setOffline] = useState(false)
  const request = useRef<AbortController | null>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const follow = useRef(true)
  const busy = phase === 'sending' || phase === 'streaming'
  const canRetry = phase === 'stopped' ||
    (phase === 'error' && failure.kind !== 'rejected' && failure.kind !== 'not-configured')
  const status = {
    idle: '',
    sending: zh ? '正在发送…' : 'Sending…',
    streaming: zh ? '正在回答…' : 'Answering…',
    stopped: zh ? '已停止回答。' : 'Reply stopped.',
    error: explain(failure, zh),
    complete: zh ? '回答完毕。' : 'Reply complete.',
  }

  useEffect(() => {
    function syncConnection() {
      setOffline(!navigator.onLine)
      if (!navigator.onLine && request.current) {
        request.current.abort()
        request.current = null
        setFailure({ kind: 'offline' })
        setPhase('error')
      }
    }
    syncConnection()
    window.addEventListener('online', syncConnection)
    window.addEventListener('offline', syncConnection)
    return () => {
      request.current?.abort()
      window.removeEventListener('online', syncConnection)
      window.removeEventListener('offline', syncConnection)
    }
  }, [])

  useEffect(() => {
    if (log.current && follow.current) log.current.scrollTop = log.current.scrollHeight
  }, [history, partial])

  async function submit(retry = false) {
    if (request.current || offline || (!retry && !draft.trim())) return
    const messages: Message[] = retry ? history : [
      ...history, { role: 'user', content: draft.trim() },
    ]
    const controller = new AbortController()
    request.current = controller
    follow.current = true
    if (!retry) setDraft('')
    setHistory(messages)
    setPartial('')
    setPhase('sending')
    field.current?.focus()
    let reply = ''
    try {
      for await (const chunk of sendMessage(messages, { signal: controller.signal })) {
        if (controller.signal.aborted) return
        if (!chunk) continue
        reply += chunk
        setPhase('streaming')
        setPartial(reply)
      }
      if (controller.signal.aborted) return
      setHistory([...messages, { role: 'assistant', content: reply }])
      setPartial('')
      setPhase('complete')
    } catch (error) {
      if (controller.signal.aborted) return
      if (!(error instanceof ChatError)) throw error
      setFailure({ kind: error.kind, wait: error.detail.retryAfterSeconds })
      setPhase('error')
      if (error.kind === 'rejected') {
        // Sending it again would fail again, so hand the question back for editing.
        setHistory(messages.slice(0, -1))
        setDraft(current => current || messages.at(-1)!.content)
      }
    } finally {
      if (request.current === controller) request.current = null
    }
  }

  function stop() {
    request.current?.abort()
    request.current = null
    setPhase('stopped')
    field.current?.focus()
  }

  const starters = zh
    ? ['Leo 如何用 AI 自动化软件开发？', 'Leo 用过哪些语言？', 'Leo 在哪里实习过？']
    : ['How does Leo automate work with AI agents?', 'Which languages has Leo used?', 'Where has Leo worked?']
  const quiet = phase === 'complete' && !offline

  return (
    <form className="ask-chat" onSubmit={event => {
      event.preventDefault()
      void submit()
    }}>
      <div className="ask-log" ref={log} role="log" aria-label={zh ? '聊天记录' : 'Conversation'}
        aria-busy={busy} tabIndex={history.length ? 0 : -1}
        onScroll={event => {
          const box = event.currentTarget
          follow.current = box.scrollHeight - box.scrollTop - box.clientHeight < 32
        }}>
        {!history.length && <div className="ask-empty">
          <h2>{zh ? '从哪里聊起？' : 'Where should we start?'}</h2>
          {starters.map(question => <button type="button" key={question} onClick={() => {
            setDraft(question)
            field.current?.focus()
          }}>{question}</button>)}
        </div>}
        {history.map(({ role, content }, index) => <Turn key={index} role={role} zh={zh}>{content}</Turn>)}
        {partial && <Turn role="assistant" zh={zh}>{partial}</Turn>}
        {phase === 'sending' && <div className="ask-turn assistant" aria-hidden="true">
          <span className="who">AI Leo</span><span className="ask-wait"><i /><i /><i /></span>
        </div>}
      </div>
      <div className="ask-state">
        <p role="status" className={quiet ? 'ask-hidden' : offline || phase === 'error' ? 'bad' : undefined}>
          {offline ? (zh ? '网络已断开，重新联网后即可发送。' : 'You’re offline. Reconnect to send a question.') : status[phase]}
        </p>
        {canRetry && !offline && <button type="button" onClick={() => void submit(true)}>{zh ? '重新提问' : 'Ask again'}</button>}
      </div>
      <div className="ask-compose">
        <label className="ask-hidden" htmlFor="ask-question">{zh ? '你的问题' : 'Your question'}</label>
        <textarea id="ask-question" ref={field} rows={1} value={draft}
          placeholder={zh ? '问问 Leo 的项目或经历' : 'Ask about Leo’s work'}
          onChange={event => setDraft(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
              event.preventDefault()
              void submit()
            }
          }} />
        {busy ? <button type="button" key="stop" onClick={stop}>{zh ? '停止' : 'Stop'}</button>
          : <button type="submit" key="send" disabled={offline || !draft.trim()}>{zh ? '发送' : 'Send'}</button>}
      </div>
    </form>
  )
}

function Turn({ role, zh, children }: { role: Message['role'], zh: boolean, children: string }) {
  const mine = role === 'user'
  return <div className={'ask-turn ' + role}>
    <span className={mine ? 'ask-hidden' : 'who'}>{mine ? (zh ? '你：' : 'You: ') : 'AI Leo'}</span>
    <p>{children}</p>
  </div>
}
