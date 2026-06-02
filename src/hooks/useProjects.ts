import { useState, useEffect } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { Project, AppData } from '../types'

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([])

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
    const data = await invoke<AppData>('get_data')
    setProjects(data.projects.sort((a, b) => 
      new Date(b.lastOpenedAt).getTime() - new Date(a.lastOpenedAt).getTime()
    ))
  }

  const addProject = async (name: string, color: string, icon: string, selectedTags: string[] = []) => {
    const data = await invoke<AppData>('get_data')
    const now = new Date().toISOString()
    const newProject: Project = {
      id: `project-${Date.now()}`,
      name,
      color,
      icon,
      createdAt: now,
      lastOpenedAt: now,
      maxContentLength: 500,
      selectedTags,
    }
    data.projects.push(newProject)
    await invoke('save_app_data', { data })
    setProjects(data.projects.sort((a, b) => 
      new Date(b.lastOpenedAt).getTime() - new Date(a.lastOpenedAt).getTime()
    ))
    return newProject.id
  }

  const updateProject = async (id: string, updates: Partial<Project>) => {
    const data = await invoke<AppData>('get_data')
    const index = data.projects.findIndex(p => p.id === id)
    if (index !== -1) {
      data.projects[index] = { ...data.projects[index], ...updates }
      await invoke('save_app_data', { data })
      setProjects(data.projects.sort((a, b) => 
        new Date(b.lastOpenedAt).getTime() - new Date(a.lastOpenedAt).getTime()
      ))
    }
  }

  const deleteProject = async (id: string) => {
    const data = await invoke<AppData>('get_data')
    data.projects = data.projects.filter(p => p.id !== id)
    data.tasks = data.tasks.filter(t => t.projectId !== id)
    if (data.settings.lastProjectId === id) {
      data.settings.lastProjectId = data.projects[0]?.id || null
    }
    await invoke('save_app_data', { data })
    setProjects(data.projects)
  }

  const openProject = async (id: string) => {
    const data = await invoke<AppData>('get_data')
    const index = data.projects.findIndex(p => p.id === id)
    if (index !== -1) {
      data.projects[index].lastOpenedAt = new Date().toISOString()
      data.settings.lastProjectId = id
      await invoke('save_app_data', { data })
    }
  }

  return { 
    projects, 
    setProjects, 
    addProject, 
    updateProject, 
    deleteProject, 
    openProject,
    loadProjects 
  }
}