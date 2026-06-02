import { useState, useCallback } from 'react'
import { Task } from '../types'
import { v4 as uuidv4 } from 'uuid'

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])

  const addTask = useCallback((content: string, priority: 'high' | 'medium' | 'low' = 'low', tags: string[] = [], projectId: string) => {
    const newTask: Task = {
      id: uuidv4(),
      content,
      priority,
      tags,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
      order: Date.now(),
      projectId,
    }
    setTasks(prev => [...prev, newTask])
  }, [])

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, ...updates } : task
    ))
  }, [])

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id))
  }, [])

  const toggleComplete = useCallback((id: string) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? {
        ...task,
        completed: !task.completed,
        completedAt: !task.completed ? new Date().toISOString() : null
      } : task
    ))
  }, [])

  const reorderTask = useCallback((taskId: string, targetId: string) => {
    setTasks(prev => {
      const task = prev.find(t => t.id === taskId)
      const target = prev.find(t => t.id === targetId)
      
      if (!task || !target || task.priority !== target.priority) {
        return prev
      }
      
      const samePriorityTasks = prev
        .filter(t => t.priority === task.priority && !t.completed)
        .sort((a, b) => a.order - b.order)
      
      const taskIndex = samePriorityTasks.findIndex(t => t.id === taskId)
      const targetIndex = samePriorityTasks.findIndex(t => t.id === targetId)
      
      if (taskIndex === -1 || targetIndex === -1) {
        return prev
      }
      
      const newOrder = target.order
      const direction = taskIndex < targetIndex ? 1 : -1
      
      return prev.map(t => {
        if (t.id === taskId) {
          return { ...t, order: newOrder }
        }
        if (t.priority === task.priority && !t.completed) {
          const tIndex = samePriorityTasks.findIndex(st => st.id === t.id)
          if (direction === 1 && tIndex > taskIndex && tIndex <= targetIndex) {
            return { ...t, order: samePriorityTasks[tIndex - 1].order }
          }
          if (direction === -1 && tIndex >= targetIndex && tIndex < taskIndex) {
            return { ...t, order: samePriorityTasks[tIndex + 1].order }
          }
        }
        return t
      })
    })
  }, [])

  const sortedTasks = useCallback(() => {
    return [...tasks].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1
      const priorityOrder = { high: 0, medium: 1, low: 2 }
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      }
      return a.order - b.order
    })
  }, [tasks])

  const getProjectTasks = useCallback((projectId: string) => {
    return tasks.filter(t => t.projectId === projectId)
  }, [tasks])

  return {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    sortedTasks,
    setTasks,
    reorderTask,
    getProjectTasks,
  }
}