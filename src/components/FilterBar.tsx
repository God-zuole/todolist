import { useState } from 'react'
import { Tag } from '../types'

interface FilterBarProps {
  tags: Tag[]
  selectedTag: string | null
  selectedPriority: 'high' | 'medium' | 'low' | null
  searchQuery: string
  onSelectTag: (tagId: string | null) => void
  onSelectPriority: (priority: 'high' | 'medium' | 'low' | null) => void
  onSearchChange: (query: string) => void
  onReset: () => void
  fontColor: string
}

const priorityConfig = {
  high: { label: '高', color: '#ff6b6b' },
  medium: { label: '中', color: '#ffd93d' },
  low: { label: '低', color: '#4ade80' },
}

export function FilterBar({ 
  tags, 
  selectedTag, 
  selectedPriority,
  searchQuery,
  onSelectTag,
  onSelectPriority,
  onSearchChange,
  onReset,
  fontColor,
}: FilterBarProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  
  const hasActiveFilter = selectedTag || selectedPriority || searchQuery

  return (
    <div style={{ marginBottom: '12px' }}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          width: '100%',
          padding: '6px 10px',
          background: 'transparent',
          border: 'none',
          borderRadius: '6px',
          color: fontColor,
          fontSize: '12px',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: hasActiveFilter ? 1 : 0.6,
        }}
      >
        <span>
          {hasActiveFilter ? '筛选条件已应用' : '筛选条件'}
          {hasActiveFilter && (
            <span style={{ marginLeft: '6px', fontSize: '11px', opacity: 0.6 }}>
              ({searchQuery && `"${searchQuery}"`}
              {selectedPriority && ` · ${priorityConfig[selectedPriority].label}`}
              {selectedTag && ` · ${tags.find(t => t.id === selectedTag)?.name}`})
            </span>
          )}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            onClick={(e) => {
              e.stopPropagation()
              onReset()
            }}
            style={{
              fontSize: '12px',
              opacity: hasActiveFilter ? 0.6 : 0.4,
              cursor: 'pointer',
              padding: '2px 4px',
              borderRadius: '4px',
              background: hasActiveFilter ? 'rgba(255, 100, 100, 0.1)' : 'rgba(255, 255, 255, 0.05)',
            }}
          >
            ↺
          </span>
          <span style={{ fontSize: '10px', transition: 'transform 0.2s', transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
        </div>
      </button>
      
      {isExpanded && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          padding: '8px 0',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="搜索任务..."
            maxLength={20}
            style={{
              width: '100%',
              padding: '8px 10px',
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              borderRadius: '6px',
              color: fontColor,
              fontSize: '13px',
            }}
          />
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            flexWrap: 'wrap',
          }}>
            <span style={{ 
              fontSize: '11px', 
              color: 'rgba(255, 255, 255, 0.4)',
              minWidth: '40px',
            }}>
              优先:
            </span>
            <button
              onClick={() => onSelectPriority(null)}
              style={{
                padding: '4px 10px',
                fontSize: '11px',
                borderRadius: '4px',
                background: selectedPriority === null 
                  ? 'rgba(255, 255, 255, 0.15)'
                  : 'rgba(255, 255, 255, 0.05)',
                color: selectedPriority === null ? fontColor : 'rgba(255, 255, 255, 0.5)',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              全部
            </button>
            {(['high', 'medium', 'low'] as const).map(priority => {
              const config = priorityConfig[priority]
              return (
                <button
                  key={priority}
                  onClick={() => onSelectPriority(selectedPriority === priority ? null : priority)}
                  style={{
                    padding: '4px 10px',
                    fontSize: '11px',
                    borderRadius: '4px',
                    background: selectedPriority === priority 
                      ? `${config.color}20`
                      : 'rgba(255, 255, 255, 0.05)',
                    color: selectedPriority === priority ? config.color : 'rgba(255, 255, 255, 0.5)',
                    border: selectedPriority === priority 
                      ? `1px solid ${config.color}40`
                      : '1px solid transparent',
                    cursor: 'pointer',
                  }}
                >
                  {config.label}
                </button>
              )
            })}
          </div>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            flexWrap: 'wrap',
          }}>
            <span style={{ 
              fontSize: '11px', 
              color: 'rgba(255, 255, 255, 0.4)',
              minWidth: '40px',
            }}>
              标签:
            </span>
            <button
              onClick={() => onSelectTag(null)}
              style={{
                padding: '4px 10px',
                fontSize: '11px',
                borderRadius: '4px',
                background: selectedTag === null 
                  ? 'rgba(255, 255, 255, 0.15)'
                  : 'rgba(255, 255, 255, 0.05)',
                color: selectedTag === null ? fontColor : 'rgba(255, 255, 255, 0.5)',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              全部
            </button>
            {tags.map(tag => (
              <button
                key={tag.id}
                onClick={() => onSelectTag(tag.id)}
                style={{
                  padding: '4px 10px',
                  fontSize: '11px',
                  borderRadius: '4px',
                  background: selectedTag === tag.id 
                    ? `${tag.color}20`
                    : 'rgba(255, 255, 255, 0.05)',
                  color: selectedTag === tag.id ? tag.color : 'rgba(255, 255, 255, 0.5)',
                  border: selectedTag === tag.id 
                    ? `1px solid ${tag.color}40`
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
  )
}