import { useState, useCallback } from 'react'
import { Tag } from '../types'
import { v4 as uuidv4 } from 'uuid'

const DEFAULT_TAGS: Tag[] = [
  { id: 'work', name: '工作', color: '#64b4ff' },
  { id: 'life', name: '生活', color: '#ffa500' },
  { id: 'study', name: '学习', color: '#c084fc' },
]

const MAX_TAGS = 100
const MAX_TAG_NAME_LENGTH = 50

export function useTags() {
  const [tags, setTags] = useState<Tag[]>(DEFAULT_TAGS)

  const addTag = useCallback((name: string, color: string) => {
    if (tags.length >= MAX_TAGS) {
      return false
    }
    if (name.length > MAX_TAG_NAME_LENGTH) {
      return false
    }
    const newTag: Tag = {
      id: uuidv4(),
      name,
      color,
    }
    setTags(prev => [...prev, newTag])
    return true
  }, [tags.length])

  const updateTag = useCallback((id: string, updates: Partial<Tag>) => {
    if (updates.name && updates.name.length > MAX_TAG_NAME_LENGTH) {
      return false
    }
    setTags(prev => prev.map(tag =>
      tag.id === id ? { ...tag, ...updates } : tag
    ))
    return true
  }, [])

  const deleteTag = useCallback((id: string) => {
    setTags(prev => prev.filter(tag => tag.id !== id))
  }, [])

  return {
    tags,
    addTag,
    updateTag,
    deleteTag,
    setTags,
    MAX_TAGS,
    MAX_TAG_NAME_LENGTH,
  }
}