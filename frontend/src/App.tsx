import { useState } from 'react'
import Threads from './components/Threads'
import ChatRoom from './components/ChatRoom'
import Sidebar from './components/Sidebar'
import { ChatMode, Message, Session, newChatId } from './api'
import './App.css'

const WELCOME: Message = {
  role: 'assistant',
  content: '你好，我是你的 AI 旅游规划师。告诉我目的地、天数、预算和偏好，我来帮你把行程排明白。',
}

let seq = 0
function createSession(): Session {
  seq += 1
  return {
    id: `s_${seq}_${Math.random().toString(36).slice(2, 7)}`,
    chatId: newChatId(),
    title: '新会话',
    mode: 'basic',
    messages: [WELCOME],
  }
}

export default function App() {
  const [sessions, setSessions] = useState<Session[]>(() => [createSession()])
  const [activeId, setActiveId] = useState<string>(() => sessions[0].id)

  const active = sessions.find(s => s.id === activeId) ?? sessions[0]

  const newSession = () => {
    const s = createSession()
    setSessions(prev => [s, ...prev])
    setActiveId(s.id)
  }

  const deleteSession = (id: string) => {
    setSessions(prev => {
      const rest = prev.filter(s => s.id !== id)
      if (rest.length === 0) {
        const s = createSession()
        setActiveId(s.id)
        return [s]
      }
      if (id === activeId) setActiveId(rest[0].id)
      return rest
    })
  }

  // 按 sessionId 定位更新消息；首条用户消息自动作为会话标题
  const patchMessages = (id: string, updater: (msgs: Message[]) => Message[]) =>
    setSessions(prev =>
      prev.map(s => {
        if (s.id !== id) return s
        const messages = updater(s.messages)
        let title = s.title
        if (title === '新会话') {
          const firstUser = messages.find(m => m.role === 'user')
          if (firstUser) title = firstUser.content.slice(0, 18)
        }
        return { ...s, messages, title }
      }),
    )

  const setMode = (id: string, mode: ChatMode) =>
    setSessions(prev => prev.map(s => (s.id === id ? { ...s, mode } : s)))

  return (
    <div className="app">
      {/* 迷宫感发光走线背景 */}
      <div className="bg">
        <Threads color={[0, 1, 0.76]} amplitude={1.1} distance={0.2} enableMouseInteraction />
      </div>

      <div className="layout">
        <Sidebar
          sessions={sessions}
          activeId={activeId}
          onNew={newSession}
          onSelect={setActiveId}
          onDelete={deleteSession}
        />

        <div className="main">
          <header className="topbar">
            <div className="brand">
              <span className="logo">◇</span>
              <div>
                <h1>旅行迷宫</h1>
                <p>AI 旅游规划师 · Spring AI</p>
              </div>
            </div>
          </header>

          <main className="stage">
            <ChatRoom
              key={active.id}
              messages={active.messages}
              chatId={active.chatId}
              mode={active.mode}
              onPatch={updater => patchMessages(active.id, updater)}
              onMode={mode => setMode(active.id, mode)}
            />
          </main>
        </div>
      </div>
    </div>
  )
}
