import { Project, Task } from '../types'

interface ProjectCardProps {
  project: Project
  tasks: Task[]
  onClick: () => void
  onDelete: () => void
  onEdit: () => void
  fontColor: string
  isDragging?: boolean
  isDragOver?: boolean
  onDragStart?: () => void
  onDragOver?: () => void
  onDrop?: () => void
  onDragEnd?: () => void
}

export function ProjectCard({ 
  project, 
  tasks, 
  onClick, 
  onDelete, 
  onEdit, 
  fontColor,
  isDragging = false,
  isDragOver = false,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: ProjectCardProps) {
  const pendingCount = tasks.filter(t => t.projectId === project.id && !t.completed).length
  const doneCount = tasks.filter(t => t.projectId === project.id && t.completed).length
  const total = pendingCount + doneCount
  const progress = total > 0 ? (doneCount / total) * 100 : 0

  const handleDragHandleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation()
  }

  return (
    <div
      onClick={onClick}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        onDragOver?.()
      }}
      onDrop={(e) => {
        e.preventDefault()
        onDrop?.()
      }}
      onDragEnd={() => {
        onDragEnd?.()
      }}
      style={{
        background: isDragOver 
          ? 'rgba(100, 180, 255, 0.2)' 
          : isDragging 
            ? 'rgba(255, 255, 255, 0.02)' 
            : 'rgba(255, 255, 255, 0.05)',
        border: isDragOver 
          ? `2px dashed #64b4ff` 
          : isDragging 
            ? `2px dashed ${project.color}` 
            : `2px solid ${project.color}`,
        borderRadius: '12px',
        padding: '16px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        opacity: isDragging ? 0.5 : 1,
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={(e) => {
        if (!isDragging && !isDragOver) {
          const progressEl = e.currentTarget.querySelector('.progress-fill') as HTMLElement
          if (progressEl) {
            progressEl.style.background = `${project.color}60`
          }
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
        }
      }}
      onMouseLeave={(e) => {
        if (!isDragging && !isDragOver) {
          const progressEl = e.currentTarget.querySelector('.progress-fill') as HTMLElement
          if (progressEl) {
            progressEl.style.background = `${project.color}40`
          }
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'
        }
      }}
    >
      <div 
        className="progress-fill"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          width: `${progress}%`,
          background: `${project.color}40`,
          borderRadius: '0px 8px 8px 0px',
          transition: 'background 0.2s',
        }}
      />
      <div
        draggable
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = 'move'
          onDragStart?.()
        }}
        onMouseDown={handleDragHandleMouseDown}
        style={{
          cursor: 'grab',
          fontSize: '14px',
          color: 'rgba(255, 255, 255, 0.4)',
          padding: '4px',
          zIndex: 1,
        }}
        title="拖拽排序"
      >
        ⋮⋮
      </div>
      <span style={{ fontSize: '28px', zIndex: 1 }}>{project.icon}</span>
      <div style={{ flex: 1, zIndex: 1 }}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', color: fontColor }}>
          {project.name}
        </div>
        <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.5)', marginTop: '4px' }}>
          {pendingCount} 待办 · {doneCount} 完成 · {progress.toFixed(1)}%
        </div>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation()
          onEdit()
        }}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'rgba(255, 255, 255, 0.3)',
          cursor: 'pointer',
          fontSize: '14px',
          padding: '4px',
          zIndex: 1,
        }}
      >
        ✎
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation()
          onDelete()
        }}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'rgba(255, 255, 255, 0.3)',
          cursor: 'pointer',
          fontSize: '16px',
          padding: '4px',
          zIndex: 1,
        }}
      >
        ×
      </button>
    </div>
  )
}