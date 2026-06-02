import { useState, useEffect } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { Project, Task, Tag } from '../types'
import { ProjectCard } from './ProjectCard'
import { AddProject } from './AddProject'
import { EditProject } from './EditProject'

interface ProjectListProps {
  projects: Project[]
  tasks: Task[]
  tags: Tag[]
  onSelectProject: (id: string) => void
  onAddProject: (name: string, color: string, icon: string, selectedTags: string[]) => void
  onUpdateProject: (id: string, updates: Partial<Project>) => void
  onDeleteProject: (id: string) => void
  onReorderProjects: (projects: Project[]) => void
  onOpenSettings: () => void
  onOpenTagManager: () => void
  fontColor: string
  isLocked: boolean
  onToggleLock: () => void
}

export function ProjectList({
  projects,
  tasks,
  tags,
  onSelectProject,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onReorderProjects,
  onOpenSettings,
  onOpenTagManager,
  fontColor,
  isLocked,
  onToggleLock,
}: ProjectListProps) {
  const [showAddProject, setShowAddProject] = useState(false)
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null)
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null)
  const [draggingProjectId, setDraggingProjectId] = useState<string | null>(null)
  const [dragOverProjectId, setDragOverProjectId] = useState<string | null>(null)
  const [isMaximized, setIsMaximized] = useState(false)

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

  const editingProject = projects.find(p => p.id === editingProjectId)
  const deletingProject = projects.find(p => p.id === deletingProjectId)

  const handleDeleteConfirm = () => {
    if (deletingProjectId) {
      onDeleteProject(deletingProjectId)
      setDeletingProjectId(null)
    }
  }

  const handleDragStart = (projectId: string) => {
    setDraggingProjectId(projectId)
  }

  const handleDragOver = (projectId: string) => {
    if (draggingProjectId && draggingProjectId !== projectId) {
      setDragOverProjectId(projectId)
    }
  }

  const handleDrop = (targetId: string) => {
    if (draggingProjectId && draggingProjectId !== targetId) {
      const draggingIndex = projects.findIndex(p => p.id === draggingProjectId)
      const targetIndex = projects.findIndex(p => p.id === targetId)
      
      if (draggingIndex !== -1 && targetIndex !== -1) {
        const newProjects = [...projects]
        const [removed] = newProjects.splice(draggingIndex, 1)
        newProjects.splice(targetIndex, 0, removed)
        onReorderProjects(newProjects)
      }
    }
    setDraggingProjectId(null)
    setDragOverProjectId(null)
  }

  const handleDragEnd = () => {
    setDraggingProjectId(null)
    setDragOverProjectId(null)
  }

  const handleMouseDown = async (e: React.MouseEvent) => {
    if (e.button === 0 && !isLocked) {
      await invoke('start_window_drag')
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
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
          <span style={{ fontSize: '16px' }}>📝</span>
          <span style={{ fontSize: '14px', fontWeight: 500, color: fontColor }}>Desktop Todo</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            onClick={onOpenTagManager}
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
            title="标签管理"
          >
            🏷️
          </button>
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
      
      <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
        <button
          onClick={() => setShowAddProject(true)}
          style={{
            width: '100%',
            padding: '12px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            color: '#64b4ff',
            fontSize: '13px',
            cursor: 'pointer',
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          <span>+</span>
          <span>添加项目</span>
        </button>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {projects.map(project => (
            <ProjectCard
              key={project.id}
              project={project}
              tasks={tasks}
              onClick={() => onSelectProject(project.id)}
              onEdit={() => setEditingProjectId(project.id)}
              onDelete={() => setDeletingProjectId(project.id)}
              fontColor={fontColor}
              isDragging={draggingProjectId === project.id}
              isDragOver={dragOverProjectId === project.id}
              onDragStart={() => handleDragStart(project.id)}
              onDragOver={() => handleDragOver(project.id)}
              onDrop={() => handleDrop(project.id)}
              onDragEnd={handleDragEnd}
            />
          ))}
        </div>
      </div>
      
      {showAddProject && (
        <AddProject
          tags={tags}
          onAdd={onAddProject}
          onClose={() => setShowAddProject(false)}
          fontColor={fontColor}
        />
      )}

      {editingProject && (
        <EditProject
          project={editingProject}
          tags={tags}
          onSave={onUpdateProject}
          onClose={() => setEditingProjectId(null)}
        />
      )}

      {deletingProject && (
        <div
          onClick={() => setDeletingProjectId(null)}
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
              minWidth: '240px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px', color: '#fff' }}>
              确认删除项目？
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.6)', marginBottom: '16px' }}>
              删除 "{deletingProject.name}" 将同时删除该项目下的所有任务，此操作不可撤销。
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                onClick={() => setDeletingProjectId(null)}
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
                onClick={handleDeleteConfirm}
                style={{
                  padding: '8px 16px',
                  background: 'rgba(255, 107, 107, 0.3)',
                  border: '1px solid #ff6b6b',
                  borderRadius: '6px',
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