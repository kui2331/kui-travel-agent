import { useEffect, useRef, useState } from 'react'
import {
  ChatMode,
  Message,
  streamBasic,
  chatRag,
  chatReport,
  chatTools,
} from '../api'

const MODES: { key: ChatMode; label: string }[] = [
  { key: 'basic', label: '基础对话' },
  { key: 'rag', label: '知识库' },
  { key: 'report', label: '旅行报告' },
  { key: 'tools', label: '工具调用' },
]

const PLACEHOLDER: Record<ChatMode, string> = {
  basic: '说说你的出行想法，例如：帮我规划一个 3 天的杭州行程',
  rag: '问问旅行常识，例如：出境游签证该怎么准备？',
  report: '给出需求，生成结构化旅行报告，例如：去云南玩 5 天',
  tools: '试试工具，例如：保存我的旅行偏好为文件',
}

interface Props {
  messages: Message[]
  onPatch: (updater: (msgs: Message[]) => Message[]) => void
  chatId: string
  mode: ChatMode
  onMode: (mode: ChatMode) => void
}

export default function ChatRoom({ messages, onPatch, chatId, mode, onMode }: Props) {
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const esRef = useRef<EventSource | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  useEffect(() => () => esRef.current?.close(), [])

  // 更新最后一条（助手）消息
  const patchLast = (patch: Partial<Message>) =>
    onPatch(prev => {
      const next = prev.slice()
      next[next.length - 1] = { ...next[next.length - 1], ...patch }
      return next
    })

  const send = () => {
    const text = input.trim()
    if (!text || busy) return
    setInput('')
    setBusy(true)
    onPatch(prev => [
      ...prev,
      { role: 'user', content: text },
      { role: 'assistant', content: '', pending: true },
    ])

    if (mode === 'basic') {
      const es = streamBasic(text, chatId)
      esRef.current = es
      let acc = ''
      let got = false
      es.onmessage = e => {
        got = true
        acc += e.data
        patchLast({ content: acc, pending: false })
      }
      es.onerror = () => {
        es.close()
        esRef.current = null
        // Spring 的 Flux SSE 正常结束时也会触发 onerror（连接关闭）
        if (!got) patchLast({ content: '连接出错，请稍后重试。', pending: false, error: true })
        else patchLast({ pending: false })
        setBusy(false)
      }
      return
    }

    const run =
      mode === 'rag'
        ? chatRag(text, chatId).then(t => patchLast({ content: t, pending: false }))
        : mode === 'tools'
        ? chatTools(text, chatId).then(t => patchLast({ content: t, pending: false }))
        : chatReport(text, chatId).then(r =>
            patchLast({ content: r.title || '旅行规划报告', report: r, pending: false }),
          )

    run
      .catch((err: Error) => patchLast({ content: err.message || '请求失败', pending: false, error: true }))
      .finally(() => setBusy(false))
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className="chat">
      <div className="chat-list" ref={listRef}>
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            <div className={`bubble ${m.error ? 'err' : ''}`}>
              {m.pending && !m.content ? (
                <span className="dots"><i /><i /><i /></span>
              ) : m.report ? (
                <div className="report">
                  <div className="report-title">{m.report.title}</div>
                  <ol>
                    {m.report.suggestions?.map((s, k) => <li key={k}>{s}</li>)}
                  </ol>
                </div>
              ) : (
                <span className="text">{m.content}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="composer">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKey}
          placeholder={PLACEHOLDER[mode]}
          rows={1}
        />
        <button onClick={send} disabled={busy || !input.trim()}>
          {busy ? '生成中…' : '发送'}
        </button>
      </div>

      <div className="modebar">
        {MODES.map(m => (
          <button
            key={m.key}
            className={`mode ${mode === m.key ? 'active' : ''}`}
            onClick={() => onMode(m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  )
}
