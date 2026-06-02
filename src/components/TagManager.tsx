import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Tag } from '../types'

interface TagManagerProps {
  tags: Tag[]
  onAdd: (name: string, color: string) => boolean
  onUpdate: (id: string, updates: Partial<Tag>) => boolean
  onDelete: (id: string) => void
  onClose: () => void
  deleteConfirm: boolean
  maxTags: number
  maxTagNameLength: number
}

const PRESET_COLORS = [
  '#ff0000', '#ff4500', '#ff6347', '#ff7f50', '#ff8c00', '#ffa500', '#ffb347', '#ffc87c', '#ffd700', '#ffff00',
  '#daa520', '#b8860b', '#cd853f', '#d2691e', '#8b4513', '#a0522d', '#6b4423', '#8b0000', '#b22222', '#dc143c',
  '#ff1493', '#ff69b4', '#db7093', '#c71585', '#e91e63', '#f06292', '#ec407a', '#d81b60', '#ad1457', '#880e4f',
  '#9c27b0', '#ba68c8', '#ab47bc', '#8e24aa', '#7b1fa2', '#6a1b9a', '#ff6b6b', '#d35400', '#4527a0', '#e67e22',
  '#673ab7', '#7e57c2', '#5e35b1', '#512da8', '#4a148c', '#311b92', '#1a237e', '#283593', '#303f9f', '#3949ab',
  '#3f51b5', '#5c6bc0', '#42a5f5', '#2196f3', '#1e88e5', '#1976d2', '#1565c0', '#0d47a1', '#0277bd', '#01579b',
  '#00bcd4', '#00acc1', '#0097a7', '#00838f', '#006064', '#004d40', '#00796b', '#009688', '#4db6ac', '#80cbc4',
  '#00e5ff', '#1de9b6', '#00c853', '#69f0ae', '#00fa9a', '#00ff7f', '#2e7d32', '#388e3c', '#43a047', '#66bb6a',
  '#81c784', '#a5d6a7', '#c8e6c9', '#558b2f', '#689f38', '#7cb342', '#9ccc65', '#afb42b', '#c5e1a5', '#d4e157',
  '#827717', '#9e9d24', '#fdd835', '#ffeb3b', '#fff176', '#ffee58', '#fbc02d', '#f9a825', '#f57f17', '#e65100',
]

export function TagManager({ tags, onAdd, onUpdate, onDelete, onClose, deleteConfirm, maxTags, maxTagNameLength }: TagManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('')
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [tooltipInfo, setTooltipInfo] = useState<{ color: string; tagName: string; x: number; y: number } | null>(null)
  const initializedRef = useRef(false)

  const usedColors = tags.map(t => t.color.toLowerCase())

  useEffect(() => {
    if (!initializedRef.current && newTagColor === '') {
      initializedRef.current = true
      const availableColors = PRESET_COLORS.filter(c => !usedColors.includes(c.toLowerCase()))
      if (availableColors.length > 0) {
        const randomIndex = Math.floor(Math.random() * availableColors.length)
        setNewTagColor(availableColors[randomIndex])
      }
    }
  }, [usedColors, newTagColor])

  const handleAdd = () => {
    setErrorMsg(null)
    if (!newTagName.trim()) {
      setErrorMsg('请输入标签名称')
      return
    }
    if (newTagName.trim().length > maxTagNameLength) {
      setErrorMsg(`标签名称不能超过${maxTagNameLength}个字`)
      return
    }
    if (!newTagColor) {
      setErrorMsg('请选择颜色')
      return
    }
    if (usedColors.includes(newTagColor.toLowerCase())) {
      setErrorMsg('该颜色已被使用')
      return
    }
    const success = onAdd(newTagName.trim(), newTagColor)
    if (!success) {
      setErrorMsg(`最多只能创建${maxTags}个标签`)
      return
    }
    setNewTagName('')
    const availableColors = PRESET_COLORS.filter(c => !usedColors.includes(c.toLowerCase()) && c.toLowerCase() !== newTagColor.toLowerCase())
    if (availableColors.length > 0) {
      const randomIndex = Math.floor(Math.random() * availableColors.length)
      setNewTagColor(availableColors[randomIndex])
    } else {
      setNewTagColor('')
    }
  }

  const startEdit = (tag: Tag) => {
    setEditingId(tag.id)
    setEditName(tag.name)
    setEditColor(tag.color)
    setErrorMsg(null)
  }

  const saveEdit = () => {
    setErrorMsg(null)
    if (!editName.trim()) {
      setErrorMsg('请输入标签名称')
      return
    }
    if (editName.trim().length > maxTagNameLength) {
      setErrorMsg(`标签名称不能超过${maxTagNameLength}个字`)
      return
    }
    const otherUsedColors = tags.filter(t => t.id !== editingId).map(t => t.color.toLowerCase())
    if (otherUsedColors.includes(editColor.toLowerCase())) {
      setErrorMsg('该颜色已被使用')
      return
    }
    if (editingId) {
      onUpdate(editingId, { name: editName.trim(), color: editColor })
      setEditingId(null)
    }
  }

  const cancelEdit = () => {
    setEditingId(null)
    setErrorMsg(null)
  }

  return (
    <div style={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      background: 'rgba(40, 40, 40, 0.95)',
      padding: '24px',
      borderRadius: '12px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      minWidth: '400px',
      maxWidth: '450px',
      zIndex: 100,
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '16px',
      }}>
        <span style={{ fontSize: '14px', fontWeight: 500, color: 'rgba(255,255,255,0.7)' }}>全局标签管理</span>
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'rgba(255, 255, 255, 0.4)',
            cursor: 'pointer',
            fontSize: '16px',
          }}
        >
          ✕
        </button>
      </div>
      
      <div style={{ marginBottom: '12px', fontSize: '11px', color: 'rgba(255, 255, 255, 0.4)' }}>
        当前 {tags.length}/{maxTags} 个标签（每个标签最多{maxTagNameLength}字）
      </div>
      
      {errorMsg && (
        <div style={{
          marginBottom: '8px',
          padding: '6px 10px',
          background: 'rgba(255, 100, 100, 0.2)',
          borderRadius: '4px',
          color: '#ff6b6b',
          fontSize: '11px',
        }}>
          {errorMsg}
        </div>
      )}
      
      <div style={{ maxHeight: '200px', overflow: 'auto', marginBottom: '16px' }}>
        {tags.map(tag => (
          <div key={tag.id} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px',
            marginBottom: '4px',
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '6px',
          }}>
            {editingId === tag.id ? (
              <>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={maxTagNameLength}
                  style={{
                    flex: 1,
                    padding: '4px 8px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: 'none',
                    borderRadius: '4px',
                    color: 'rgba(255, 255, 255, 0.9)',
                    fontSize: '12px',
                  }}
                />
                <span style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '3px',
                  background: editColor,
                }} />
                <button
                  onClick={saveEdit}
                  style={{
                    background: 'rgba(100, 180, 255, 0.3)',
                    border: 'none',
                    borderRadius: '4px',
                    color: '#64b4ff',
                    fontSize: '11px',
                    cursor: 'pointer',
                    padding: '4px 8px',
                  }}
                >
                  保存
                </button>
                <button
                  onClick={cancelEdit}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'rgba(255, 255, 255, 0.4)',
                    fontSize: '11px',
                    cursor: 'pointer',
                  }}
                >
                  取消
                </button>
              </>
            ) : (
              <>
                <span style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '3px',
                  background: tag.color,
                }} />
                <span style={{ flex: 1, fontSize: '14px', color: '#fff' }}>{tag.name}</span>
                <button
                  onClick={() => startEdit(tag)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'rgba(255, 255, 255, 0.4)',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  ✎
                </button>
                <button
                  onClick={() => {
                    if (deleteConfirm) {
                      setShowDeleteConfirm(tag.id)
                    } else {
                      onDelete(tag.id)
                    }
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'rgba(255, 255, 255, 0.4)',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  ×
                </button>
              </>
            )}
          </div>
        ))}
      </div>
      
      {showDeleteConfirm && (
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
              确认删除此标签？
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
                  onDelete(showDeleteConfirm)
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
      
      {tags.length < maxTags && (
        <div style={{
          marginBottom: '12px',
        }}>
          <div style={{
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
            padding: '8px',
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '6px',
          }}>
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="新标签名称"
              maxLength={maxTagNameLength}
              style={{
                flex: 1,
                padding: '4px 8px',
                background: 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                borderRadius: '4px',
                color: 'rgba(255, 255, 255, 0.9)',
                fontSize: '12px',
              }}
            />
            {newTagColor && (
              <span style={{
                width: '16px',
                height: '16px',
                borderRadius: '3px',
                background: newTagColor,
              }} />
            )}
            <button
              onClick={handleAdd}
              disabled={!newTagName.trim() || !newTagColor}
              style={{
                background: newTagName.trim() && newTagColor ? 'rgba(100, 180, 255, 0.3)' : 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                borderRadius: '4px',
                color: newTagName.trim() && newTagColor ? '#64b4ff' : 'rgba(255, 255, 255, 0.4)',
                fontSize: '11px',
                cursor: newTagName.trim() && newTagColor ? 'pointer' : 'default',
                padding: '4px 8px',
              }}
            >
              添加
            </button>
          </div>
        </div>
      )}
      
      <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '8px' }}>
        选择颜色（已使用的颜色不可再选）
      </div>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(10, 28px)',
        columnGap: '0px',
        rowGap: '4px',
        maxHeight: '280px',
        overflowY: 'auto',
        justifyContent: 'center',
        padding: '8px 0',
      }}>
        {PRESET_COLORS.map(color => {
          const usedTag = tags.find(t => t.color.toLowerCase() === color.toLowerCase())
          const isUsed = usedTag && usedTag.id !== editingId
          const isSelected = editingId ? editColor === color : newTagColor === color
          return (
            <button
              key={color}
              onClick={() => {
                if (editingId) {
                  setEditColor(color)
                } else if (!isUsed) {
                  setNewTagColor(color)
                }
              }}
              onMouseEnter={(e) => {
                if (isUsed && usedTag) {
                  const rect = e.currentTarget.getBoundingClientRect()
                  setTooltipInfo({
                    color,
                    tagName: usedTag.name,
                    x: rect.left + rect.width / 2,
                    y: rect.bottom + 8,
                  })
                }
              }}
              onMouseLeave={() => setTooltipInfo(null)}
              disabled={!editingId && !!isUsed}
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '4px',
                background: color,
                border: isSelected ? '2px solid white' : '2px solid transparent',
                cursor: isUsed ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                color: '#fff',
                fontWeight: 'bold',
                opacity: isUsed ? 0.5 : 1,
              }}
            >
              {isUsed && '×'}
            </button>
          )
        })}
      </div>
      
      {tooltipInfo && createPortal(
        <div style={{
          position: 'fixed',
          left: tooltipInfo.x,
          top: tooltipInfo.y,
          transform: 'translateX(-50%)',
          background: 'rgba(60, 60, 60, 0.95)',
          padding: '6px 10px',
          borderRadius: '4px',
          fontSize: '12px',
          color: '#fff',
          whiteSpace: 'nowrap',
          zIndex: 10000,
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
          pointerEvents: 'none',
        }}>
          {tooltipInfo.tagName}
        </div>,
        document.body
      )}
    </div>
  )
}