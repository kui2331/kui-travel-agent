import { useState } from 'react'
import Threads from './components/Threads'
import ChatRoom from './components/ChatRoom'
import { ChatMode } from './api'
import './App.css'

const MODES: { key: ChatMode; label: string; hint: string }[] = [
  { key: 'basic', label: '基础对话', hint: '多轮流式对话' },
  { key: 'rag', label: '知识库', hint: '检索本地旅游文档' },
  { key: 'report', label: '旅行报告', hint: '结构化行程建议' },
  { key: 'tools', label: '工具调用', hint: '搜索 / 文件 / PDF' },
]

export default function App() {
  const [mode, setMode] = useState<ChatMode>('basic')

  return (
    <div className="app">
      {/* 迷宫感发光走线背景 */}
      <div className="bg">
        <Threads color={[0, 1, 0.76]} amplitude={1.1} distance={0.2} enableMouseInteraction />
      </div>

      <header className="topbar">
        <div className="brand">
          <span className="logo">◇</span>
          <div>
            <h1>旅行迷宫</h1>
            <p>AI 旅游规划师 · Spring AI</p>
          </div>
        </div>
        <nav className="modes">
          {MODES.map(m => (
            <button
              key={m.key}
              className={`mode ${mode === m.key ? 'active' : ''}`}
              onClick={() => setMode(m.key)}
              title={m.hint}
            >
              {m.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="stage">
        <ChatRoom mode={mode} />
      </main>
    </div>
  )
}
