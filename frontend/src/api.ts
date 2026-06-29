// 后端旅游规划 Agent 接口封装。
// 全部走同源 /api 前缀：打包后与后端同源；开发期由 vite proxy 把 /api 转发到 8123。

const BASE = '/api/ai/love_app/chat'

export type ChatMode = 'basic' | 'rag' | 'report' | 'tools'

export interface TravelReport {
  title: string
  suggestions: string[]
}

export interface Message {
  role: 'user' | 'assistant'
  content: string
  report?: TravelReport
  pending?: boolean
  error?: boolean
}

export interface Session {
  id: string
  chatId: string
  title: string
  mode: ChatMode
  messages: Message[]
}

function qs(message: string, chatId: string) {
  return `message=${encodeURIComponent(message)}&chatId=${encodeURIComponent(chatId)}`
}

/** 基础对话：SSE 流式。返回 EventSource，由调用方监听 message / error。 */
export function streamBasic(message: string, chatId: string): EventSource {
  return new EventSource(`${BASE}/sse?${qs(message, chatId)}`)
}

/** RAG 知识库问答：同步返回整段文本。 */
export async function chatRag(message: string, chatId: string): Promise<string> {
  const res = await fetch(`${BASE}/rag?${qs(message, chatId)}`)
  if (!res.ok) throw new Error(`RAG 请求失败：${res.status}`)
  return res.text()
}

/** 工具调用：同步返回整段文本。 */
export async function chatTools(message: string, chatId: string): Promise<string> {
  const res = await fetch(`${BASE}/tools?${qs(message, chatId)}`)
  if (!res.ok) throw new Error(`工具调用请求失败：${res.status}`)
  return res.text()
}

/** 旅行报告：结构化 JSON。 */
export async function chatReport(message: string, chatId: string): Promise<TravelReport> {
  const res = await fetch(`${BASE}/report?${qs(message, chatId)}`)
  if (!res.ok) throw new Error(`报告生成失败：${res.status}`)
  return res.json()
}

/** 生成一个会话 ID（同一会话多轮、跨模式共享后端对话记忆）。 */
export function newChatId(): string {
  return 'travel_' + Math.random().toString(36).slice(2, 10)
}
