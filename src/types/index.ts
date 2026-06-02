export interface Project {
  id: string
  name: string
  color: string
  icon: string
  createdAt: string
  lastOpenedAt: string
  maxContentLength: number
  selectedTags: string[]
}

export interface Task {
  id: string
  content: string
  priority: 'high' | 'medium' | 'low'
  tags: string[]
  completed: boolean
  createdAt: string
  completedAt: string | null
  order: number
  projectId: string
}

export interface Tag {
  id: string
  name: string
  color: string
}

export interface AppSettings {
  windowX: number
  windowY: number
  windowWidth: number
  windowHeight: number
  autoStart: boolean
  hotkeyAdd: string
  hotkeyToggle: string
  showCompleted: boolean
  isLocked: boolean
  opacity: number
  backgroundColor: string
  fontColor: string
  fontScale: number
  deleteConfirm: boolean
  splitMode: boolean
  fontFamily: string
  lastProjectId: string | null
}

export interface AppData {
  projects: Project[]
  tasks: Task[]
  tags: Tag[]
  settings: AppSettings
}