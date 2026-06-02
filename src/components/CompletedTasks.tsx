import { useState } from 'react'
import { Task, Tag } from '../types'

interface CompletedTasksProps {
  tasks: Task[]
  tags: Tag[]
  onRestore: (id: string) => void
  onDelete: (id: string) => void
  deleteConfirm: boolean
}

const priorityColors = {
  high: '#ff6b6b',
  medium: '#ffd93d',
  low: '#4ade80',
}

const priorityLabels = {
  high: '高',
  medium: '中',
  low: '低',
}

export function CompletedTasks({ tasks, tags, onRestore, onDelete, deleteConfirm }: CompletedTasksProps) {
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
  const [copySuccessMap, setCopySuccessMap] = useState<Record<string, boolean>>({})

  const handleCopy = (e: React.MouseEvent, taskId: string, content: string) => {
    e.stopPropagation()
    navigator.clipboard.writeText(content)
    setCopySuccessMap(prev => ({ ...prev, [taskId]: true }))
    setTimeout(() => {
      setCopySuccessMap(prev => ({ ...prev, [taskId]: false }))
    }, 1000)
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div>
      {tasks.map(task => {
        const taskTags = tags.filter(tag => task.tags.includes(tag.id))
        const isTaskExpanded = expandedTaskId === task.id
        return (
          <div key={task.id} style={{
            marginBottom: '6px',
            borderLeft: `3px solid ${priorityColors[task.priority as keyof typeof priorityColors]}`,
            borderRadius: '8px',
            background: 'rgba(255, 255, 255, 0.05)',
          }}>
            <div
              onClick={() => setExpandedTaskId(isTaskExpanded ? null : task.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '8px 12px',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  width: '40px',
                  marginRight: '8px',
                  display: 'grid',
                  gridTemplateColumns: '18px 18px',
                  gap: '2px',
                  flexShrink: 0,
                }}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onRestore(task.id)
                  }}
                  style={{
                    width: '18px',
                    height: '18px',
                    background: 'transparent',
                    border: 'none',
                    color: 'rgba(100, 180, 255, 0.6)',
                    cursor: 'pointer',
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '4px',
                    transition: 'all 0.2s',
                  }}
                  title="恢复"
                >
                  ↩
                </button>
                <button
                  onClick={(e) => handleCopy(e, task.id, task.content)}
                  style={{
                    width: '18px',
                    height: '18px',
                    background: copySuccessMap[task.id] ? 'rgba(74, 222, 128, 0.2)' : 'transparent',
                    border: copySuccessMap[task.id] ? '1px solid rgba(74, 222, 128, 0.5)' : 'none',
                    color: copySuccessMap[task.id] ? '#4ade80' : 'rgba(255, 255, 255, 0.4)',
                    cursor: 'pointer',
                    fontSize: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '4px',
                    transition: 'all 0.2s',
                  }}
                  title="复制内容"
                >
                  {copySuccessMap[task.id] ? '✓' : '⧉'}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    if (deleteConfirm) {
                      setShowDeleteConfirm(task.id)
                    } else {
                      onDelete(task.id)
                    }
                  }}
                  style={{
                    width: '18px',
                    height: '18px',
                    background: 'transparent',
                    border: 'none',
                    color: 'rgba(255, 80, 80, 0.8)',
                    cursor: 'pointer',
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '4px',
                    transition: 'all 0.2s',
                  }}
                  title="删除"
                >
                  ✕
                </button>
              </div>

              <span style={{
                color: priorityColors[task.priority as keyof typeof priorityColors],
                opacity: 0.6,
                fontSize: '14px',
                flex: 1,
              }}>
                {task.content}
              </span>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px', marginLeft: '8px', flexShrink: 0 }}>
                <span style={{
                  fontSize: '10px',
                  padding: '2px 6px',
                  borderRadius: '3px',
                  background: `${priorityColors[task.priority as keyof typeof priorityColors]}20`,
                  color: priorityColors[task.priority as keyof typeof priorityColors],
                }}>
                  {priorityLabels[task.priority as keyof typeof priorityLabels]}
                </span>
                {taskTags.map(tag => (
                  <span
                    key={tag.id}
                    style={{
                      fontSize: '10px',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      background: `${tag.color}20`,
                      color: tag.color,
                    }}
                  >
                    {tag.name}
                  </span>
                ))}
              </div>
            </div>
            
            {showDeleteConfirm === task.id && (
              <div
                onClick={() => setShowDeleteConfirm(null)}
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'rgba(0, 0, 0, 0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1000,
                }}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    background: 'rgba(50, 50, 50, 0.95)',
                    padding: '20px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    minWidth: '200px',
                  }}
                >
                  <div style={{ marginBottom: '16px', color: 'rgba(255, 255, 255, 0.9)', fontSize: '14px' }}>
                    确认删除此任务？
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <button
                      onClick={() => setShowDeleteConfirm(null)}
                      style={{
                        padding: '6px 12px',
                        background: 'rgba(255, 255, 255, 0.1)',
                        border: 'none',
                        borderRadius: '4px',
                        color: 'rgba(255, 255, 255, 0.7)',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                    >
                      取消
                    </button>
                    <button
                      onClick={() => {
                        onDelete(task.id)
                        setShowDeleteConfirm(null)
                      }}
                      style={{
                        padding: '6px 12px',
                        background: 'rgba(255, 100, 100, 0.3)',
                        border: 'none',
                        borderRadius: '4px',
                        color: '#ff6b6b',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                    >
                      删除
                    </button>
                  </div>
                </div>
              </div>
            )}
                
                {isTaskExpanded && (
                  <div style={{
                    borderRadius: '0 0 8px 8px',
                    padding: '12px',
                    fontSize: '12px',
                    color: 'rgba(255, 255, 255, 0.6)',
                  }}>
                    <div style={{ marginBottom: '6px', display: 'flex', gap: '16px' }}>
                      <span>
                        <span style={{ color: 'rgba(255, 255, 255, 0.4)' }}>创建: </span>
                        {formatDate(task.createdAt)}
                      </span>
                      {task.completedAt && (
                        <span>
                          <span style={{ color: 'rgba(255, 255, 255, 0.4)' }}>完成: </span>
                          {formatDate(task.completedAt)}
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ color: 'rgba(255, 255, 255, 0.4)' }}>优先级: </span>
                        <span style={{
                          color: priorityColors[task.priority as keyof typeof priorityColors],
                          padding: '2px 6px',
                          borderRadius: '3px',
                          background: `${priorityColors[task.priority as keyof typeof priorityColors]}20`,
                        }}>
                          {priorityLabels[task.priority as keyof typeof priorityLabels]}
                        </span>
                      </span>
                      {taskTags.length > 0 && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ color: 'rgba(255, 255, 255, 0.4)' }}>标签: </span>
                          {taskTags.map(tag => (
                            <span
                              key={tag.id}
                              style={{
                                fontSize: '10px',
                                padding: '2px 6px',
                                borderRadius: '3px',
                                background: `${tag.color}20`,
                                color: tag.color,
                              }}
                            >
                              {tag.name}
                            </span>
                          ))}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
  )
}