import { useRef, useEffect } from 'react'
import { Tag } from '../types'

interface AddTaskProps {
  tags: Tag[]
  maxContentLength?: number
  onAdd: (content: string, priority: 'high' | 'medium' | 'low', tags: string[]) => void
  content: string
  priority: 'high' | 'medium' | 'low'
  selectedTags: string[]
  onContentChange: (content: string) => void
  onPriorityChange: (priority: 'high' | 'medium' | 'low') => void
  onSelectedTagsChange: (tags: string[]) => void
  isExpanded: boolean
  onExpandedChange: (expanded: boolean) => void
}

const priorityOptions = [
  { value: 'high', label: '高', color: '#ff6b6b' },
  { value: 'medium', label: '中', color: '#ffd93d' },
  { value: 'low', label: '低', color: '#4ade80' },
]

export function AddTask({ tags, maxContentLength = 500, onAdd, content, priority, selectedTags, onContentChange, onPriorityChange, onSelectedTagsChange, isExpanded, onExpandedChange }: AddTaskProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px'
    }
  }, [content])

  useEffect(() => {
    if (isExpanded && textareaRef.current) {
      textareaRef.current.focus()
      if (content) {
        textareaRef.current.setSelectionRange(content.length, content.length)
      }
    }
  }, [isExpanded])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (content.trim()) {
      onAdd(content.trim(), priority, selectedTags)
      onContentChange('')
    }
  }

  const toggleTag = (tagId: string) => {
    onSelectedTagsChange(
      selectedTags.includes(tagId) 
        ? selectedTags.filter(id => id !== tagId)
        : [...selectedTags, tagId]
    )
  }

  return (
    <div style={{ background: 'rgba(0, 0, 0, 0.2)', borderRadius: '8px' }}>
      <button
        onClick={() => onExpandedChange(!isExpanded)}
        style={{
          width: '100%',
          padding: '10px 12px',
          background: 'transparent',
          border: 'none',
          borderRadius: '8px',
          color: '#64b4ff',
          fontSize: '13px',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span>+ 添加任务</span>
        <span style={{ fontSize: '10px', transition: 'transform 0.2s', transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
      </button>
      
      {isExpanded && (
        <form onSubmit={handleSubmit} style={{ padding: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            placeholder="任务内容..."
            maxLength={maxContentLength}
            autoFocus
            rows={1}
            style={{
              width: '100%',
              padding: '8px 10px',
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              borderRadius: '6px',
              color: priority ? (priorityOptions.find(o => o.value === priority)?.color || '#fff') : '#fff',
              fontSize: '13px',
              marginBottom: '10px',
              resize: 'none',
              overflow: 'hidden',
              minHeight: '32px',
            }}
          />
          <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.3)', marginBottom: '10px', textAlign: 'right' }}>
            {content.length}/{maxContentLength}
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
            <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.4)' }}>优先级:</span>
            {priorityOptions.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onPriorityChange(opt.value as 'high' | 'medium' | 'low')}
                style={{
                  padding: '4px 10px',
                  fontSize: '11px',
                  borderRadius: '4px',
                  background: priority === opt.value 
                    ? `${opt.color}30`
                    : 'rgba(255, 255, 255, 0.05)',
                  color: priority === opt.value ? opt.color : 'rgba(255, 255, 255, 0.6)',
                  border: priority === opt.value 
                    ? `1px solid ${opt.color}`
                    : '1px solid transparent',
                  cursor: 'pointer',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
          
          {tags.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.4)' }}>标签:</span>
              {tags.map(tag => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  style={{
                    padding: '3px 6px',
                    fontSize: '10px',
                    borderRadius: '3px',
                    background: selectedTags.includes(tag.id) 
                      ? `${tag.color}30`
                      : 'rgba(255, 255, 255, 0.05)',
                    color: selectedTags.includes(tag.id) ? tag.color : 'rgba(255, 255, 255, 0.6)',
                    border: selectedTags.includes(tag.id) 
                      ? `1px solid ${tag.color}`
                      : '1px solid transparent',
                    cursor: 'pointer',
                  }}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          )}
          
          <button
            type="submit"
            style={{
              width: '100%',
              padding: '8px',
              background: 'rgba(100, 180, 255, 0.3)',
              border: 'none',
              borderRadius: '6px',
              color: '#64b4ff',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            添加
          </button>
        </form>
      )}
    </div>
  )
}