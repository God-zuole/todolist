import { useState, useRef, useEffect, RefObject } from 'react'
import { Task, Tag } from '../types'

interface TaskItemProps {
  task: Task
  tags: Tag[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onEdit: (id: string, content: string) => void
  onUpdate: (id: string, updates: Partial<Task>) => void
  onDragStart: (id: string, priority: 'high' | 'medium' | 'low') => void
  onDragOver: (id: string, priority: 'high' | 'medium' | 'low') => boolean
  onDrop: (id: string, priority: 'high' | 'medium' | 'low') => void
  isDragging: boolean
  canDrop: boolean
  deleteConfirm: boolean
  scrollContainerRef: RefObject<HTMLDivElement | null>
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

export function TaskItem({
  task,
  tags,
  onToggle,
  onDelete,
  onEdit,
  onUpdate,
  onDragStart,
  onDragOver,
  onDrop,
  isDragging,
  canDrop,
  deleteConfirm,
  scrollContainerRef,
}: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(task.content)
  const [showDetail, setShowDetail] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [copySuccess, setCopySuccess] = useState(false)
  const dragRef = useRef<HTMLDivElement>(null)
  const editTextareaRef = useRef<HTMLTextAreaElement>(null)
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const detailRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isEditing && editTextareaRef.current) {
      editTextareaRef.current.style.height = 'auto'
      editTextareaRef.current.style.height = editTextareaRef.current.scrollHeight + 'px'
      setTimeout(() => {
        dragRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }, 50)
    }
  }, [editContent, isEditing])

  useEffect(() => {
    if (showDetail && detailRef.current && scrollContainerRef.current) {
      setTimeout(() => {
        const container = scrollContainerRef.current
        const detail = detailRef.current
        if (!container || !detail) return
        
        const containerRect = container.getBoundingClientRect()
        const detailRect = detail.getBoundingClientRect()
        
        const detailBottom = detailRect.bottom
        const containerVisibleBottom = containerRect.bottom
        
        if (detailBottom > containerVisibleBottom - 8) {
          const overflow = detailBottom - containerVisibleBottom + 16
          container.scrollTop += overflow
        }
      }, 350)
    }
  }, [showDetail, scrollContainerRef])

  const handleDoubleClick = () => {
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current)
      clickTimerRef.current = null
    }
    setIsEditing(true)
    setEditContent(task.content)
  }

  const handleEditSubmit = () => {
    if (editContent.trim()) {
      onEdit(task.id, editContent.trim())
    }
    setIsEditing(false)
  }

  const handleClick = () => {
    if (isEditing) return
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current)
    }
    clickTimerRef.current = setTimeout(() => {
      setShowDetail(prev => !prev)
      clickTimerRef.current = null
    }, 200)
  }

  const taskTags = tags.filter(tag => task.tags.includes(tag.id))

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

  const handlePriorityChange = (newPriority: 'high' | 'medium' | 'low') => {
    onUpdate(task.id, { priority: newPriority })
  }

  const handleTagToggle = (tagId: string) => {
    const newTags = task.tags.includes(tagId)
      ? task.tags.filter(id => id !== tagId)
      : [...task.tags, tagId]
    onUpdate(task.id, { tags: newTags })
  }

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (deleteConfirm) {
      setShowDeleteConfirm(true)
    } else {
      onDelete(task.id)
    }
  }

  const handleConfirmDelete = () => {
    onDelete(task.id)
    setShowDeleteConfirm(false)
  }

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', task.id)
    e.dataTransfer.effectAllowed = 'move'
    onDragStart(task.id, task.priority)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = canDrop ? 'move' : 'none'
    onDragOver(task.id, task.priority)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    onDrop(task.id, task.priority)
  }

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard.writeText(task.content)
    setCopySuccess(true)
    setTimeout(() => setCopySuccess(false), 1000)
  }

  return (
    <div
      ref={dragRef}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div
        style={{
          marginBottom: '6px',
          borderLeft: `3px solid ${priorityColors[task.priority]}`,
          borderRadius: '8px',
          background: task.completed 
            ? 'rgba(255, 255, 255, 0.02)' 
            : isDragging 
              ? 'rgba(255, 255, 255, 0.15)'
              : canDrop 
                ? 'rgba(255, 255, 255, 0.1)'
                : 'rgba(255, 255, 255, 0.05)',
          opacity: isDragging ? 0.5 : 1,
          transition: 'background 0.2s, opacity 0.2s',
        }}
      >
        <div
          className={`task-item ${task.completed ? 'completed' : ''} fade-in`}
          onClick={handleClick}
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
              marginRight: '10px',
              display: 'grid',
              gridTemplateColumns: '18px 18px',
              gap: '2px',
              flexShrink: 0,
            }}
          >
            <div
              draggable
              onDragStart={handleDragStart}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '18px',
                height: '18px',
                cursor: 'grab',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '2px',
              }}
              title="拖拽排序"
            >
              <div style={{ width: '12px', height: '2px', background: 'rgba(255, 255, 255, 0.4)', borderRadius: '1px' }} />
              <div style={{ width: '12px', height: '2px', background: 'rgba(255, 255, 255, 0.4)', borderRadius: '1px' }} />
              <div style={{ width: '12px', height: '2px', background: 'rgba(255, 255, 255, 0.4)', borderRadius: '1px' }} />
            </div>
            <button
              onClick={handleDeleteClick}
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
            <button
              onClick={(e) => { e.stopPropagation(); onToggle(task.id) }}
              style={{
                width: '18px',
                height: '18px',
                background: 'transparent',
                border: 'none',
                color: task.completed ? '#4ade80' : 'rgba(255, 255, 255, 0.4)',
                cursor: 'pointer',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '4px',
                transition: 'all 0.2s',
              }}
              title={task.completed ? '标记未完成' : '标记完成'}
            >
              ✓
            </button>
            <button
              onClick={handleCopy}
              style={{
                width: '18px',
                height: '18px',
                background: copySuccess ? 'rgba(74, 222, 128, 0.2)' : 'transparent',
                border: copySuccess ? '1px solid rgba(74, 222, 128, 0.5)' : 'none',
                color: copySuccess ? '#4ade80' : 'rgba(255, 255, 255, 0.4)',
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
              {copySuccess ? '✓' : '⧉'}
            </button>
          </div>
        
        <div style={{ flex: 1, minWidth: 0 }}>
          {isEditing ? (
            <textarea
              ref={editTextareaRef}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onBlur={handleEditSubmit}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleEditSubmit()
                }
                if (e.key === 'Escape') setIsEditing(false)
              }}
              onClick={(e) => e.stopPropagation()}
              autoFocus
              maxLength={500}
              rows={1}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                borderRadius: '4px',
                padding: '4px 8px',
                color: priorityColors[task.priority],
                fontSize: '14px',
                resize: 'none',
                overflow: 'hidden',
                minHeight: '24px',
              }}
            />
          ) : (
            <span
              onDoubleClick={handleDoubleClick}
              style={{
                color: priorityColors[task.priority],
                textDecoration: task.completed ? 'line-through' : 'none',
                fontSize: '14px',
                wordBreak: 'break-word',
              }}
            >
              {task.content}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px', marginLeft: '8px', flexShrink: 0 }}>
          <span style={{
            fontSize: '10px',
            color: priorityColors[task.priority],
            padding: '2px 6px',
            borderRadius: '3px',
            background: `${priorityColors[task.priority]}20`,
          }}>
            {priorityLabels[task.priority]}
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
      
      <div
        ref={detailRef}
        className={`task-detail-panel ${showDetail ? 'expanded' : 'collapsed'}`}
        style={{
          borderRadius: '0 0 8px 8px',
          padding: showDetail ? '12px' : '0',
        }}
      >
        {showDetail && (
          <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.6)' }}>
            <div style={{ marginBottom: '8px' }}>
              <span style={{ color: 'rgba(255, 255, 255, 0.4)' }}>创建时间: </span>
              <span>{formatDate(task.createdAt)}</span>
            </div>
            {task.completedAt && (
              <div style={{ marginBottom: '8px' }}>
                <span style={{ color: 'rgba(255, 255, 255, 0.4)' }}>完成时间: </span>
                <span>{formatDate(task.completedAt)}</span>
              </div>
            )}
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '11px' }}>优先级:</span>
              {[
                { value: 'high', label: '高', color: '#ff6b6b' },
                { value: 'medium', label: '中', color: '#ffd93d' },
                { value: 'low', label: '低', color: '#4ade80' },
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={(e) => {
                    e.stopPropagation()
                    handlePriorityChange(opt.value as 'high' | 'medium' | 'low')
                  }}
                  style={{
                    padding: '4px 10px',
                    fontSize: '11px',
                    borderRadius: '4px',
                    background: task.priority === opt.value 
                      ? `${opt.color}30`
                      : 'rgba(255, 255, 255, 0.05)',
                    color: task.priority === opt.value ? opt.color : 'rgba(255, 255, 255, 0.6)',
                    border: task.priority === opt.value 
                      ? `1px solid ${opt.color}`
                      : '1px solid transparent',
                    cursor: 'pointer',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '11px' }}>标签:</span>
              {tags.map(tag => (
                <button
                  key={tag.id}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleTagToggle(tag.id)
                  }}
                  style={{
                    padding: '4px 8px',
                    fontSize: '11px',
                    borderRadius: '4px',
                    background: task.tags.includes(tag.id) 
                      ? `${tag.color}30`
                      : 'rgba(255, 255, 255, 0.05)',
                    color: task.tags.includes(tag.id) ? tag.color : 'rgba(255, 255, 255, 0.6)',
                    border: task.tags.includes(tag.id) 
                      ? `1px solid ${tag.color}`
                      : '1px solid transparent',
                    cursor: 'pointer',
                  }}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      </div>
      
      {showDeleteConfirm && (
        <div
          onClick={() => setShowDeleteConfirm(false)}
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
                onClick={() => setShowDeleteConfirm(false)}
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
                onClick={handleConfirmDelete}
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
    </div>
  )
}