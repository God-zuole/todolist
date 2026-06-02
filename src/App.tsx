import { useState, useEffect, useRef } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { listen } from '@tauri-apps/api/event'
import { useTasks } from './hooks/useTasks'
import { useTags } from './hooks/useTags'
import { useProjects } from './hooks/useProjects'
import { TitleBar } from './components/TitleBar'
import { TaskItem } from './components/TaskItem'
import { AddTask } from './components/AddTask'
import { TabSwitcher } from './components/TabSwitcher'
import { FilterBar } from './components/FilterBar'
import { CompletedTasks } from './components/CompletedTasks'
import { SettingsPanel } from './components/SettingsPanel'
import { TagManager } from './components/TagManager'
import { ProjectList } from './components/ProjectList'
import { AppData } from './types'

function App() {
  const { tasks, addTask, updateTask, deleteTask, toggleComplete, setTasks, reorderTask, getProjectTasks } = useTasks()
  const { tags, addTag, updateTag, deleteTag, setTags, MAX_TAGS, MAX_TAG_NAME_LENGTH } = useTags()
  const { projects, setProjects, addProject, updateProject, deleteProject, openProject } = useProjects()
  const [isLoading, setIsLoading] = useState(true)
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null)
  const isDataLoadedRef = useRef(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showTagManager, setShowTagManager] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [opacity, setOpacity] = useState(0.85)
  const [backgroundColor, setBackgroundColor] = useState('#1e1e1e')
  const [fontColor, setFontColor] = useState('#ffffff')
  const [fontScale, setFontScale] = useState(1.0)
  const [fontFamily, setFontFamily] = useState('Microsoft YaHei, sans-serif')
  const [deleteConfirm, setDeleteConfirm] = useState(true)
  const [splitMode, setSplitMode] = useState(false)
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null)
  const [draggingPriority, setDraggingPriority] = useState<'high' | 'medium' | 'low' | null>(null)
  const [dropTargetId, setDropTargetId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'todo' | 'done'>('todo')
  const [selectedTagTodo, setSelectedTagTodo] = useState<string | null>(null)
  const [selectedPriorityTodo, setSelectedPriorityTodo] = useState<'high' | 'medium' | 'low' | null>(null)
  const [searchQueryTodo, setSearchQueryTodo] = useState('')
  const [selectedTagDone, setSelectedTagDone] = useState<string | null>(null)
  const [selectedPriorityDone, setSelectedPriorityDone] = useState<'high' | 'medium' | 'low' | null>(null)
  const [searchQueryDone, setSearchQueryDone] = useState('')
  const [addTaskContent, setAddTaskContent] = useState('')
  const [addTaskPriority, setAddTaskPriority] = useState<'high' | 'medium' | 'low'>('low')
  const [addTaskSelectedTags, setAddTaskSelectedTags] = useState<string[]>([])
  const [addTaskExpanded, setAddTaskExpanded] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const currentProjectIdRef = useRef<string | null>(null)

  useEffect(() => {
    currentProjectIdRef.current = currentProjectId
  }, [currentProjectId])

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    const mainWindow = getCurrentWindow()
    const unlisten = mainWindow.listen('tauri://close-requested', async () => {
      const position = await invoke<[number, number, number, number]>('save_window_position')
      
      const data = await invoke<AppData>('get_data')
      const updatedData: AppData = {
        projects: data.projects,
        tasks: data.tasks,
        tags: data.tags,
        settings: {
          windowX: position[0],
          windowY: position[1],
          windowWidth: position[2],
          windowHeight: position[3],
          autoStart: data.settings.autoStart,
          hotkeyAdd: data.settings.hotkeyAdd,
          hotkeyToggle: data.settings.hotkeyToggle,
          showCompleted: data.settings.showCompleted,
          isLocked: isLocked,
          opacity: opacity,
          backgroundColor: backgroundColor,
          fontColor: fontColor,
          fontScale: fontScale,
          fontFamily: fontFamily,
          deleteConfirm: deleteConfirm,
          splitMode: splitMode,
          lastProjectId: currentProjectId,
        },
      }
      await invoke('save_app_data', { data: updatedData })

      mainWindow.hide()
    })

    return () => { unlisten.then(f => f()) }
  }, [isLocked, opacity, backgroundColor, fontColor, fontScale, fontFamily, deleteConfirm, splitMode, currentProjectId])

  useEffect(() => {
    const unlisten = listen('quick-add-task', () => {
      setAddTaskExpanded(true)
      setTimeout(() => {
        const textarea = document.querySelector('textarea[placeholder="任务内容..."]') as HTMLTextAreaElement | null
        textarea?.focus()
      }, 100)
    })
    return () => { unlisten.then(f => f()) }
  }, [])

  useEffect(() => {
    if (!isLoading) {
      invoke('set_window_resizable', { resizable: !isLocked }).catch(console.error)
    }
  }, [isLocked, isLoading])

  useEffect(() => {
    if (!isLoading) {
      saveData()
    }
  }, [tasks, tags, projects, isLocked, opacity, backgroundColor, fontColor, fontScale, fontFamily, deleteConfirm, splitMode, currentProjectId])

  const loadData = async () => {
    try {
      const data = await invoke<AppData>('get_data')
      const tasksWithOrder = data.tasks.map((task, index) => ({
        ...task,
        order: task.order ?? index * 1000 + Date.now(),
      }))
      setTasks(tasksWithOrder)
      setTags(data.tags)
      // Update old projects' maxContentLength from 100 to 500
      const updatedProjects = data.projects.map(p => ({
        ...p,
        maxContentLength: Math.max(p.maxContentLength, 500),
      }))
      setProjects(updatedProjects.sort((a, b) => 
        new Date(b.lastOpenedAt).getTime() - new Date(a.lastOpenedAt).getTime()
      ))
      setIsLocked(data.settings.isLocked ?? false)
      setOpacity(data.settings.opacity ?? 0.85)
      setBackgroundColor(data.settings.backgroundColor ?? '#1e1e1e')
      setFontColor(data.settings.fontColor ?? '#ffffff')
      setFontScale(data.settings.fontScale ?? 1.0)
      setFontFamily(data.settings.fontFamily ?? 'Microsoft YaHei, sans-serif')
      setDeleteConfirm(data.settings.deleteConfirm ?? true)
      setSplitMode(data.settings.splitMode ?? false)
      if (data.settings.lastProjectId && data.projects.find(p => p.id === data.settings.lastProjectId)) {
        setCurrentProjectId(data.settings.lastProjectId)
      }
      isDataLoadedRef.current = true
      setIsLoading(false)
    } catch (error) {
      console.error('Failed to load data:', error)
      setIsLoading(false)
    }
  }

  const saveData = async () => {
    const data: AppData = {
      projects,
      tasks,
      tags,
      settings: {
        windowX: 100,
        windowY: 100,
        windowWidth: 300,
        windowHeight: 400,
        autoStart: false,
        hotkeyAdd: 'Ctrl+Shift+A',
        hotkeyToggle: 'Ctrl+Shift+T',
        showCompleted: false,
        isLocked,
        opacity,
        backgroundColor,
        fontColor,
        fontScale,
        fontFamily,
        deleteConfirm,
        splitMode,
        lastProjectId: currentProjectId,
      },
    }
    try {
      await invoke('save_app_data', { data })
    } catch (error) {
      console.error('Failed to save data:', error)
    }
  }

  const handleSelectProject = async (id: string) => {
    await openProject(id)
    setCurrentProjectId(id)
  }

  const handleBackToProjects = () => {
    setCurrentProjectId(null)
  }

  const handleAddProject = async (name: string, color: string, icon: string, selectedTags: string[] = []) => {
    await addProject(name, color, icon, selectedTags)
  }

  const handleDeleteProject = async (id: string) => {
    if (projects.length <= 1) return
    await deleteProject(id)
    if (currentProjectId === id) {
      setCurrentProjectId(null)
    }
  }

  const handleAddTag = (name: string, color: string): boolean => {
    return addTag(name, color)
  }

  const handleToggleSplitMode = () => {
    const newSplitMode = !splitMode
    setSplitMode(newSplitMode)
  }

  const handleDragStart = (id: string, priority: 'high' | 'medium' | 'low') => {
    setDraggingTaskId(id)
    setDraggingPriority(priority)
  }

  const handleDragOver = (id: string, priority: 'high' | 'medium' | 'low'): boolean => {
    if (draggingPriority === priority) {
      setDropTargetId(id)
      return true
    }
    return false
  }

  const handleDrop = (targetId: string, priority: 'high' | 'medium' | 'low') => {
    if (draggingTaskId && draggingPriority === priority && draggingTaskId !== targetId) {
      reorderTask(draggingTaskId, targetId)
    }
    setDraggingTaskId(null)
    setDraggingPriority(null)
    setDropTargetId(null)
  }

  if (isLoading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'rgba(255, 255, 255, 0.6)',
      }}>
        加载中...
      </div>
    )
  }

  const currentProject = projects.find(p => p.id === currentProjectId)
  const projectTasks = currentProjectId ? getProjectTasks(currentProjectId) : []
  const availableTags = currentProjectId && currentProject?.selectedTags
    ? tags.filter(t => currentProject.selectedTags.includes(t.id))
    : []
  const pendingTasks = currentProjectId 
    ? projectTasks.filter(t => !t.completed).sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1
        const priorityOrder = { high: 0, medium: 1, low: 2 }
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority]
        }
        return a.order - b.order
      })
    : []
  const completedTasks = currentProjectId 
    ? projectTasks.filter(t => t.completed).sort((a, b) => {
        const aTime = a.completedAt ? new Date(a.completedAt).getTime() : 0
        const bTime = b.completedAt ? new Date(b.completedAt).getTime() : 0
        return bTime - aTime
      })
    : []

  const filterByTag = (tasks: typeof pendingTasks, tag: string | null) => 
    tag ? tasks.filter(t => t.tags.includes(tag)) : tasks

  const filterByPriority = (tasks: typeof pendingTasks, priority: 'high' | 'medium' | 'low' | null) =>
    priority ? tasks.filter(t => t.priority === priority) : tasks

  const filterBySearch = (tasks: typeof pendingTasks, query: string) =>
    query ? tasks.filter(t => t.content.toLowerCase().includes(query.toLowerCase())) : tasks

  const filteredPendingTasksTodo = filterBySearch(filterByPriority(filterByTag(pendingTasks, selectedTagTodo), selectedPriorityTodo), searchQueryTodo)
  const filteredCompletedTasksDone = filterBySearch(filterByPriority(filterByTag(completedTasks, selectedTagDone), selectedPriorityDone), searchQueryDone)

  return (
    <div style={{ 
      height: '100vh', 
      width: '100%',
      overflow: 'hidden',
    }}>
      <div style={{ 
        width: `${100 / fontScale}%`,
        height: `${100 / fontScale}vh`,
        transform: `scale(${fontScale})`,
        transformOrigin: 'top left',
        display: 'flex', 
        flexDirection: 'column',
        background: `rgba(${hexToRgb(backgroundColor)}, ${opacity})`,
        backdropFilter: 'blur(10px)',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        color: fontColor,
        fontFamily: fontFamily,
      }}>
        {currentProjectId === null ? (
          <ProjectList
            projects={projects}
            tasks={tasks}
            tags={tags}
            onSelectProject={handleSelectProject}
            onAddProject={handleAddProject}
            onUpdateProject={updateProject}
            onDeleteProject={handleDeleteProject}
            onReorderProjects={setProjects}
            onOpenSettings={() => setShowSettings(true)}
            onOpenTagManager={() => setShowTagManager(true)}
            fontColor={fontColor}
            isLocked={isLocked}
            onToggleLock={() => setIsLocked(!isLocked)}
          />
        ) : (
          <>
            <TitleBar
              pendingCount={pendingTasks.length}
              doneCount={completedTasks.length}
              isLocked={isLocked}
              splitMode={splitMode}
              showBack={true}
              projectName={currentProject?.name || ''}
              projectIcon={currentProject?.icon || '📋'}
              projectColor={currentProject?.color || '#64b4ff'}
              projects={projects}
              currentProjectId={currentProjectId}
              onSelectProject={handleSelectProject}
              onToggleLock={() => setIsLocked(!isLocked)}
              onToggleSplitMode={handleToggleSplitMode}
              onOpenSettings={() => setShowSettings(true)}
              onBack={handleBackToProjects}
              fontColor={fontColor}
            />
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}>
            {splitMode ? (
              <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRight: '1px solid rgba(255, 255, 255, 0.1)' }}>
                  <div style={{ padding: '12px 16px' }}>
                    <div style={{
                      padding: '10px 16px',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.15)',
                      color: fontColor,
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      textAlign: 'center',
                    }}>
                      Todo List ({pendingTasks.length})
                    </div>
                  </div>
                  <div style={{ padding: '12px 16px' }}>
                    <FilterBar
                      tags={availableTags}
                      selectedTag={selectedTagTodo}
                      selectedPriority={selectedPriorityTodo}
                      searchQuery={searchQueryTodo}
                      onSelectTag={setSelectedTagTodo}
                      onSelectPriority={setSelectedPriorityTodo}
                      onSearchChange={setSearchQueryTodo}
                      onReset={() => {
                        setSelectedTagTodo(null)
                        setSelectedPriorityTodo(null)
                        setSearchQueryTodo('')
                      }}
                      fontColor={fontColor}
                    />
                  </div>
                  <div ref={scrollContainerRef} style={{ padding: '0 16px', flex: 1, overflow: 'auto' }}>
                    {filteredPendingTasksTodo.length === 0 ? (
                      <div style={{
                        textAlign: 'center',
                        color: 'rgba(255, 255, 255, 0.4)',
                        padding: '32px 0',
                        fontSize: '14px',
                      }}>
                        {selectedTagTodo || selectedPriorityTodo ? '筛选条件下暂无任务' : '暂无任务，请添加...'}
                      </div>
                    ) : (
                      filteredPendingTasksTodo.map(task => (
                        <TaskItem
                          key={task.id}
                          task={task}
                          tags={availableTags}
                          onToggle={toggleComplete}
                          onDelete={deleteTask}
                          onEdit={(id, content) => updateTask(id, { content })}
                          onUpdate={updateTask}
                          onDragStart={handleDragStart}
                          onDragOver={handleDragOver}
                          onDrop={handleDrop}
                          isDragging={draggingTaskId === task.id}
                          canDrop={dropTargetId === task.id && draggingPriority === task.priority}
                          deleteConfirm={deleteConfirm}
                          scrollContainerRef={scrollContainerRef}
                        />
                      ))
                    )}
                  </div>
                  <div style={{ padding: '0 16px 16px 16px' }}>
                    <AddTask 
                      tags={availableTags}
                      maxContentLength={currentProject?.maxContentLength || 500}
                      onAdd={(content, priority, selectedTags) => addTask(content, priority, selectedTags, currentProjectId!)} 
                      content={addTaskContent}
                      priority={addTaskPriority}
                      selectedTags={addTaskSelectedTags}
                      onContentChange={setAddTaskContent}
                      onPriorityChange={setAddTaskPriority}
                      onSelectedTagsChange={setAddTaskSelectedTags}
                      isExpanded={addTaskExpanded}
                      onExpandedChange={setAddTaskExpanded}
                    />
                  </div>
                </div>
                
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ padding: '12px 16px' }}>
                    <div style={{
                      padding: '10px 16px',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.15)',
                      color: fontColor,
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      textAlign: 'center',
                    }}>
                      Done List ({completedTasks.length})
                    </div>
                  </div>
                  <div style={{ padding: '12px 16px' }}>
                    <FilterBar
                      tags={availableTags}
                      selectedTag={selectedTagDone}
                      selectedPriority={selectedPriorityDone}
                      searchQuery={searchQueryDone}
                      onSelectTag={setSelectedTagDone}
                      onSelectPriority={setSelectedPriorityDone}
                      onSearchChange={setSearchQueryDone}
                      onReset={() => {
                        setSelectedTagDone(null)
                        setSelectedPriorityDone(null)
                        setSearchQueryDone('')
                      }}
                      fontColor={fontColor}
                    />
                  </div>
                  <div style={{ padding: '0 16px', flex: 1, overflow: 'auto' }}>
                    {filteredCompletedTasksDone.length === 0 ? (
                      <div style={{
                        textAlign: 'center',
                        color: 'rgba(255, 255, 255, 0.4)',
                        padding: '32px 0',
                        fontSize: '14px',
                      }}>
                        {selectedTagDone || selectedPriorityDone ? '筛选条件下暂无已完成任务' : '暂无已完成的任务'}
                      </div>
                    ) : (
                      <CompletedTasks
                        tasks={filteredCompletedTasksDone}
                        tags={availableTags}
                        onRestore={(id) => updateTask(id, { completed: false, completedAt: null })}
                        onDelete={deleteTask}
                        deleteConfirm={deleteConfirm}
                      />
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div style={{ padding: '16px 16px 0 16px' }}>
                  <TabSwitcher
                    activeTab={activeTab}
                    onSwitch={setActiveTab}
                    todoCount={pendingTasks.length}
                    doneCount={completedTasks.length}
                    fontColor={fontColor}
                  />
                  
                  <FilterBar
                    tags={availableTags}
                    selectedTag={activeTab === 'todo' ? selectedTagTodo : selectedTagDone}
                    selectedPriority={activeTab === 'todo' ? selectedPriorityTodo : selectedPriorityDone}
                    searchQuery={activeTab === 'todo' ? searchQueryTodo : searchQueryDone}
                    onSelectTag={activeTab === 'todo' ? setSelectedTagTodo : setSelectedTagDone}
                    onSelectPriority={activeTab === 'todo' ? setSelectedPriorityTodo : setSelectedPriorityDone}
                    onSearchChange={activeTab === 'todo' ? setSearchQueryTodo : setSearchQueryDone}
                    onReset={() => {
                      if (activeTab === 'todo') {
                        setSelectedTagTodo(null)
                        setSelectedPriorityTodo(null)
                        setSearchQueryTodo('')
                      } else {
                        setSelectedTagDone(null)
                        setSelectedPriorityDone(null)
                        setSearchQueryDone('')
                      }
                    }}
                    fontColor={fontColor}
                  />
                </div>
                
                <div ref={scrollContainerRef} style={{ padding: '0 16px', flex: 1, overflow: 'auto' }}>
                  {activeTab === 'todo' ? (
                    <>
                      {filteredPendingTasksTodo.length === 0 ? (
                        <div style={{
                          textAlign: 'center',
                          color: 'rgba(255, 255, 255, 0.4)',
                          padding: '32px 0',
                          fontSize: '14px',
                        }}>
                          {selectedTagTodo || selectedPriorityTodo ? '筛选条件下暂无任务' : '暂无任务，请添加...'}
                        </div>
                      ) : (
                        filteredPendingTasksTodo.map(task => (
                          <TaskItem
                            key={task.id}
                            task={task}
                            tags={availableTags}
                            onToggle={toggleComplete}
                            onDelete={deleteTask}
                            onEdit={(id, content) => updateTask(id, { content })}
                            onUpdate={updateTask}
                            onDragStart={handleDragStart}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                            isDragging={draggingTaskId === task.id}
                            canDrop={dropTargetId === task.id && draggingPriority === task.priority}
                            deleteConfirm={deleteConfirm}
                            scrollContainerRef={scrollContainerRef}
                            />
                        ))
                      )}
                    </>
                  ) : (
                    <>
                      {filteredCompletedTasksDone.length === 0 ? (
                        <div style={{
                          textAlign: 'center',
                          color: 'rgba(255, 255, 255, 0.4)',
                          padding: '32px 0',
                          fontSize: '14px',
                        }}>
                          {selectedTagDone || selectedPriorityDone ? '筛选条件下暂无已完成任务' : '暂无已完成的任务'}
                        </div>
                      ) : (
                        <CompletedTasks
                          tasks={filteredCompletedTasksDone}
                          tags={availableTags}
                          onRestore={(id) => updateTask(id, { completed: false, completedAt: null })}
                          onDelete={deleteTask}
                          deleteConfirm={deleteConfirm}
                        />
                      )}
                    </>
                  )}
                </div>
                
                {activeTab === 'todo' && (
                  <div style={{ padding: '0 16px 16px 16px' }}>
                    <AddTask 
                      tags={availableTags}
                      maxContentLength={currentProject?.maxContentLength || 500}
                      onAdd={(content, priority, selectedTags) => addTask(content, priority, selectedTags, currentProjectId!)} 
                      content={addTaskContent}
                      priority={addTaskPriority}
                      selectedTags={addTaskSelectedTags}
                      onContentChange={setAddTaskContent}
                      onPriorityChange={setAddTaskPriority}
                      onSelectedTagsChange={setAddTaskSelectedTags}
                      isExpanded={addTaskExpanded}
                      onExpandedChange={setAddTaskExpanded}
                    />
                  </div>
                )}
              </>
            )}
              </div>
            </div>
          </>
        )}
      </div>

      {showSettings && (
        <SettingsPanel
          onClose={() => setShowSettings(false)}
          opacity={opacity}
          backgroundColor={backgroundColor}
          fontColor={fontColor}
          fontScale={fontScale}
          fontFamily={fontFamily}
          deleteConfirm={deleteConfirm}
          onOpacityChange={setOpacity}
          onBackgroundColorChange={setBackgroundColor}
          onFontColorChange={setFontColor}
          onFontScaleChange={setFontScale}
          onFontFamilyChange={setFontFamily}
          onDeleteConfirmChange={setDeleteConfirm}
        />
      )}
      {showTagManager && (
        <TagManager
          tags={tags}
          onAdd={handleAddTag}
          onUpdate={updateTag}
          onDelete={deleteTag}
          onClose={() => setShowTagManager(false)}
          deleteConfirm={deleteConfirm}
          maxTags={MAX_TAGS}
          maxTagNameLength={MAX_TAG_NAME_LENGTH}
        />
      )}
    </div>
  )
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (result) {
    return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
  }
  return '30, 30, 30'
}

export default App