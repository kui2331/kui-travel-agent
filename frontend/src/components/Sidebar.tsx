import { Session } from '../api'

interface Props {
  sessions: Session[]
  activeId: string
  onNew: () => void
  onSelect: (id: string) => void
  onDelete: (id: string) => void
}

export default function Sidebar({ sessions, activeId, onNew, onSelect, onDelete }: Props) {
  return (
    <aside className="sidebar">
      <button className="new-session" onClick={onNew}>
        <span className="plus">+</span> 新会话
      </button>

      <div className="session-list">
        {sessions.map(s => (
          <div
            key={s.id}
            className={`session-item ${s.id === activeId ? 'active' : ''}`}
            onClick={() => onSelect(s.id)}
            title={s.title}
          >
            <span className="session-title">{s.title}</span>
            <button
              className="session-del"
              title="删除会话"
              onClick={e => {
                e.stopPropagation()
                onDelete(s.id)
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="sidebar-foot">仅当前会话内存保存</div>
    </aside>
  )
}
