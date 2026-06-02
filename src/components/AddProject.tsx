import { useState } from 'react'
import { Tag } from '../types'

interface AddProjectProps {
  tags: Tag[]
  onAdd: (name: string, color: string, icon: string, selectedTags: string[]) => void
  onClose: () => void
  fontColor: string
}

const rainbowColors = [
  '#ff6b6b', '#ffa500', '#ffd93d', '#4ade80', '#64b4ff', '#00bfff', '#c084fc',
]

const iconOptions = [
  '📋', '📁', '💼', '🏠', '📚', '🎯', '💡', '🚀', '🎨', '🎮',
  '🎵', '📱', '💰', '🏋️', '🌍', '✈️', '🛒', '📝', '🔧', '❤️',
]

const MAX_SELECTED_TAGS = 20

export function AddProject({ tags, onAdd, onClose, fontColor }: AddProjectProps) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(rainbowColors[0])
  const [icon, setIcon] = useState(iconOptions[0])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [customColor, setCustomColor] = useState(color)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim()) {
      onAdd(name.trim(), color, icon, selectedTags)
      onClose()
    }
  }

  const toggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      setSelectedTags(selectedTags.filter(id => id !== tagId))
    } else if (selectedTags.length < MAX_SELECTED_TAGS) {
      setSelectedTags([...selectedTags, tagId])
    }
  }

  return (
    <div
      onClick={onClose}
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
          background: 'rgba(30, 30, 30, 0.95)',
          padding: '20px',
          borderRadius: '12px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          minWidth: '280px',
          maxWidth: '320px',
        }}
      >
        <div style={{ fontSize: '14px', fontWeight: 'bold', color: fontColor, marginBottom: '16px' }}>
          添加项目
        </div>
        
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="项目名称"
            maxLength={20}
            autoFocus
            style={{
              width: '100%',
              padding: '10px',
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              borderRadius: '6px',
              color: fontColor,
              fontSize: '13px',
              marginBottom: '16px',
            }}
          />
          
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.4)', marginBottom: '8px' }}>
              颜色
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
              {rainbowColors.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '4px',
                    background: c,
                    border: color === c && !rainbowColors.includes(customColor) ? '2px solid #fff' : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="color"
                value={customColor}
                onChange={(e) => { setCustomColor(e.target.value); setColor(e.target.value); }}
                style={{
                  width: '32px',
                  height: '24px',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              />
              <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)' }}>自定义颜色</span>
            </div>
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.4)', marginBottom: '8px' }}>
              图标
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {iconOptions.map(i => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIcon(i)}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '6px',
                    background: icon === i ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                    border: 'none',
                    fontSize: '16px',
                    cursor: 'pointer',
                  }}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.4)', marginBottom: '8px' }}>
              选择标签（最多{MAX_SELECTED_TAGS}个，已选{selectedTags.length}个）
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', maxHeight: '120px', overflow: 'auto' }}>
              {tags.map(tag => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  disabled={!selectedTags.includes(tag.id) && selectedTags.length >= MAX_SELECTED_TAGS}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    background: selectedTags.includes(tag.id) ? `${tag.color}30` : 'rgba(255, 255, 255, 0.05)',
                    border: selectedTags.includes(tag.id) ? `1px solid ${tag.color}` : '1px solid transparent',
                    color: selectedTags.includes(tag.id) ? tag.color : 'rgba(255, 255, 255, 0.6)',
                    fontSize: '11px',
                    cursor: (!selectedTags.includes(tag.id) && selectedTags.length >= MAX_SELECTED_TAGS) ? 'not-allowed' : 'pointer',
                    opacity: (!selectedTags.includes(tag.id) && selectedTags.length >= MAX_SELECTED_TAGS) ? 0.5 : 1,
                  }}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '8px 16px',
                background: 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                borderRadius: '6px',
                color: 'rgba(255, 255, 255, 0.7)',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              取消
            </button>
            <button
              type="submit"
              style={{
                padding: '8px 16px',
                background: 'rgba(100, 180, 255, 0.3)',
                border: 'none',
                borderRadius: '6px',
                color: '#64b4ff',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              添加
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}