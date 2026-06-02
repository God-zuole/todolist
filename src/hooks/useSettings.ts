import { useState, useEffect } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { AppData, AppSettings } from '../types'

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const data = await invoke<AppData>('get_data')
      setSettings(data.settings)
      setIsLoading(false)
      return data
    } catch (error) {
      console.error('Failed to load data:', error)
      setIsLoading(false)
      return null
    }
  }

  const saveData = async (data: AppData) => {
    try {
      await invoke('save_app_data', { data })
    } catch (error) {
      console.error('Failed to save data:', error)
    }
  }

  return {
    settings,
    setSettings,
    isLoading,
    loadData,
    saveData,
  }
}