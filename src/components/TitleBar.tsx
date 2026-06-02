import { invoke } from '@tauri-apps/api/core'
import { useState, useRef, useEffect } from 'react'
import { Project } from '../types'
import html2canvas from 'html2canvas'

interface TitleBarProps {
  pendingCount: number
  doneCount: number
  isLocked: boolean
  splitMode: boolean
  showBack?: boolean
  projectName?: string
  projectIcon?: string
  projectColor?: string
  projects?: Project[]
  currentProjectId?: string | null
  onSelectProject?: (id: string) => void
  onToggleLock: () => void
  onToggleSplitMode: () => void
  onOpenSettings: () => void
  onBack?: () => void
  fontColor: string
}

export function TitleBar({
  pendingCount,
  doneCount,
  isLocked,
  splitMode,
  showBack,
  projectName,
  projectIcon,
  projectColor,
  projects,
  currentProjectId,
  onSelectProject,
  onToggleLock,
  onToggleSplitMode,
  onOpenSettings,
  onBack,
  fontColor
}: TitleBarProps) {
  const [showProjectDropdown, setShowProjectDropdown] = useState(false)
  const [isMaximized, setIsMaximized] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowProjectDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    invoke<boolean>('is_maximized').then(setIsMaximized).catch(console.error)
  }, [])

  const handleClose = async () => {
    await invoke('hide_window')
  }

  const handleMaximize = async () => {
    const maximized = await invoke<boolean>('toggle_maximize')
    setIsMaximized(maximized)
  }

  const handleMouseDown = async (e: React.MouseEvent) => {
    if (e.button === 0 && !isLocked) {
      await invoke('start_window_drag')
    }
  }

  const handleScreenshot = async () => {
    try {
      const canvas = await html2canvas(document.body, {
        useCORS: true,
        backgroundColor: null,
        scale: 1,
      })
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('无法获取 canvas 上下文')
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      await invoke('save_screenshot', {
        rgba: Array.from(imageData.data),
        width: canvas.width,
        height: canvas.height,
      })
    } catch (err) {
      console.error('截图失败:', err)
    }
  }

  return (
    <div
      onMouseDown={handleMouseDown}
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 16px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        cursor: isLocked ? 'default' : 'move',
        userSelect: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {showBack && (
          <button
            onClick={onBack}
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.6)',
              cursor: 'pointer',
              fontSize: '14px',
              padding: '2px',
            }}
          >
            ←
          </button>
        )}
        <div 
          ref={dropdownRef}
          style={{ position: 'relative' }}
        >
          <div
            onClick={(e) => {
              e.stopPropagation()
              if (projects && onSelectProject) {
                setShowProjectDropdown(!showProjectDropdown)
              }
            }}
            onMouseDown={(e) => {
              e.stopPropagation()
            }}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '4px',
              cursor: projects && onSelectProject ? 'pointer' : 'default',
              padding: projects && onSelectProject ? '4px 8px' : '0',
              borderRadius: '4px',
              background: showProjectDropdown ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
            }}
          >
            <span style={{ fontSize: '16px' }}>{projectIcon || '📝'}</span>
            <span style={{ fontSize: '14px', fontWeight: 500, color: projectColor || fontColor }}>
              {projectName || 'Todo List'}
            </span>
            {projects && onSelectProject && (
              <span style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.4)' }}>
                {showProjectDropdown ? '▼' : '▸'}
              </span>
            )}
          </div>
          {showProjectDropdown && projects && onSelectProject && (
            <div
              onMouseDown={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                marginTop: '4px',
                background: 'rgba(30, 30, 30, 0.95)',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                minWidth: '150px',
                zIndex: 1000,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
              }}
            >
              {projects.map(project => (
                <div
                  key={project.id}
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelectProject(project.id)
                    setShowProjectDropdown(false)
                  }}
                  onMouseDown={(e) => e.stopPropagation()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 12px',
                    cursor: 'pointer',
                    background: project.id === currentProjectId 
                      ? 'rgba(255, 255, 255, 0.1)' 
                      : 'transparent',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                  }}
                  onMouseEnter={(e) => {
                    if (project.id !== currentProjectId) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (project.id !== currentProjectId) {
                      e.currentTarget.style.background = 'transparent'
                    }
                  }}
                >
                  <span style={{ fontSize: '14px' }}>{project.icon}</span>
                  <span style={{ 
                    fontSize: '12px', 
                    color: project.id === currentProjectId ? project.color : 'rgba(255, 255, 255, 0.7)'
                  }}>
                    {project.name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        <span style={{
          fontSize: '12px',
          color: fontColor,
          opacity: 0.5,
          marginLeft: '8px',
        }}>
          {splitMode ? `${pendingCount}项待办 · ${doneCount}项完成` : `${pendingCount}项待办`}
        </span>
      </div>
      
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button
          onClick={onToggleLock}
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            background: isLocked ? 'rgba(255, 107, 107, 0.3)' : 'transparent',
            border: isLocked ? '1px solid rgba(255, 107, 107, 0.5)' : 'none',
            borderRadius: '4px',
            color: isLocked ? '#ff6b6b' : 'rgba(255, 255, 255, 0.4)',
            cursor: 'pointer',
            fontSize: '12px',
            padding: isLocked ? '2px 6px' : '2px',
          }}
          title={isLocked ? '解锁窗口' : '锁定窗口'}
        >
          {isLocked ? '🔒' : '🔓'}
        </button>
        <button
          onClick={onToggleSplitMode}
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            background: splitMode ? 'rgba(255, 165, 0, 0.3)' : 'transparent',
            border: splitMode ? '1px solid rgba(255, 165, 0, 0.5)' : 'none',
            borderRadius: '4px',
            color: splitMode ? '#ffa500' : 'rgba(255, 255, 255, 0.4)',
            cursor: 'pointer',
            fontSize: '12px',
            padding: splitMode ? '2px 6px' : '2px',
          }}
          title={splitMode ? '合并窗口' : '裂开窗口'}
        >
          ⚡
        </button>
        <button
          onClick={handleScreenshot}
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            background: 'transparent',
            border: 'none',
            borderRadius: '4px',
            color: 'rgba(255, 255, 255, 0.4)',
            cursor: 'pointer',
            fontSize: '12px',
            padding: '2px',
          }}
          title="截屏"
        >
          📷
        </button>
        <button
          onClick={onOpenSettings}
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            background: 'transparent',
            border: 'none',
            borderRadius: '4px',
            color: 'rgba(255, 255, 255, 0.4)',
            cursor: 'pointer',
            fontSize: '12px',
            padding: '2px',
          }}
          title="设置"
        >
          ⚙️
        </button>

        <button
          onClick={handleMaximize}
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            background: isMaximized ? 'rgba(100, 180, 255, 0.3)' : 'transparent',
            border: isMaximized ? '1px solid rgba(100, 180, 255, 0.5)' : 'none',
            borderRadius: '4px',
            color: isMaximized ? '#64b4ff' : 'rgba(255, 255, 255, 0.4)',
            cursor: 'pointer',
            fontSize: '12px',
            padding: isMaximized ? '2px 6px' : '2px',
          }}
          title={isMaximized ? '还原窗口' : '最大化窗口'}
        >
          {isMaximized ? '🗗' : '🗖'}
        </button>

        <button
          onClick={handleClose}
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            background: 'transparent',
            border: 'none',
            color: fontColor,
            opacity: 0.4,
            cursor: 'pointer',
            fontSize: '16px',
          }}
        >
          ✕
        </button>
      </div>
    </div>
  )
}