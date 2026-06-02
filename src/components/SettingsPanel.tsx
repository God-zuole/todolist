import { useState, useEffect } from 'react'
import { invoke } from '@tauri-apps/api/core'

interface SettingsPanelProps {
  onClose: () => void
  opacity: number
  backgroundColor: string
  fontColor: string
  fontScale: number
  fontFamily: string
  deleteConfirm: boolean
  onOpacityChange: (opacity: number) => void
  onBackgroundColorChange: (color: string) => void
  onFontColorChange: (color: string) => void
  onFontScaleChange: (scale: number) => void
  onFontFamilyChange: (family: string) => void
  onDeleteConfirmChange: (confirm: boolean) => void
}

const PRESET_BG_COLORS = [
  '#000000', '#1e1e1e', '#1a1a2e', '#0d1b2a', '#1b4332', '#2d1b36', '#2a1a1a',
  '#ff6b6b', '#ffa500', '#ffd93d', '#4ade80', '#64b4ff', '#6366f1', '#a855f7',
]

const PRESET_FONT_COLORS = [
  '#ff6b6b', '#ffa500', '#ffd93d', '#4ade80', '#64b4ff', '#6366f1', '#a855f7',
]

const FONT_FAMILY_OPTIONS = [
  { value: 'Microsoft YaHei, sans-serif', label: '微软雅黑' },
  { value: 'SimSun, serif', label: '宋体' },
  { value: 'SimHei, sans-serif', label: '黑体' },
  { value: 'PingFang SC, sans-serif', label: '苹方' },
  { value: 'Arial, sans-serif', label: 'Arial' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: 'Courier New, monospace', label: 'Courier New' },
]

const FONT_SCALE_OPTIONS = [
  { value: 0.8, label: '80% (缩小)' },
  { value: 0.9, label: '90%' },
  { value: 1.0, label: '100% (默认)' },
  { value: 1.1, label: '110%' },
  { value: 1.2, label: '120% (放大)' },
]

export function SettingsPanel({ onClose, opacity, backgroundColor, fontColor, fontScale, fontFamily, deleteConfirm, onOpacityChange, onBackgroundColorChange, onFontColorChange, onFontScaleChange, onFontFamilyChange, onDeleteConfirmChange }: SettingsPanelProps) {
  const [autoStart, setAutoStart] = useState(false)

  useEffect(() => {
    loadAutoStart()
  }, [])

  const loadAutoStart = async () => {
    try {
      const enabled = await invoke<boolean>('get_auto_start')
      setAutoStart(enabled)
    } catch (error) {
      console.error('Failed to get auto start:', error)
    }
  }

  const handleAutoStartChange = async (enable: boolean) => {
    try {
      await invoke('set_auto_start', { enable })
      setAutoStart(enable)
    } catch (error) {
      console.error('Failed to set auto start:', error)
    }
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
      minWidth: '280px',
      maxWidth: '320px',
      zIndex: 100,
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '16px',
      }}>
        <span style={{ fontSize: '16px', fontWeight: 500, color: 'rgba(255, 255, 255, 0.7)' }}>设置</span>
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
      
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '13px', marginBottom: '8px', color: 'rgba(255, 255, 255, 0.7)' }}>
          不透明度: {Math.round(opacity * 100)}%
        </div>
        <input
          type="range"
          min="0.3"
          max="1"
          step="0.05"
          value={opacity}
          onChange={(e) => onOpacityChange(parseFloat(e.target.value))}
          style={{
            width: '100%',
            accentColor: '#64b4ff',
          }}
        />
      </div>
      
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '13px', marginBottom: '8px', color: 'rgba(255, 255, 255, 0.7)' }}>
          背景颜色
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
          {PRESET_BG_COLORS.map(color => (
            <button
              key={color}
              onClick={() => onBackgroundColorChange(color)}
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '4px',
                background: color,
                border: backgroundColor === color ? '2px solid #64b4ff' : '2px solid transparent',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="color"
            value={backgroundColor}
            onChange={(e) => onBackgroundColorChange(e.target.value)}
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
        <div style={{ fontSize: '13px', marginBottom: '8px', color: 'rgba(255, 255, 255, 0.7)' }}>
          字体颜色
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
          {PRESET_FONT_COLORS.map(color => (
            <button
              key={color}
              onClick={() => onFontColorChange(color)}
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '4px',
                background: color,
                border: fontColor === color ? '2px solid #64b4ff' : '2px solid transparent',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="color"
            value={fontColor}
            onChange={(e) => onFontColorChange(e.target.value)}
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
        <div style={{ fontSize: '13px', marginBottom: '8px', color: 'rgba(255, 255, 255, 0.7)' }}>
          字体缩放
        </div>
        <select
          value={fontScale}
          onChange={(e) => onFontScaleChange(parseFloat(e.target.value))}
          style={{
            width: '100%',
            padding: '8px 10px',
            background: 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            borderRadius: '6px',
            color: fontColor,
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          {FONT_SCALE_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value} style={{ background: '#333', color: '#fff' }}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '13px', marginBottom: '8px', color: 'rgba(255, 255, 255, 0.7)' }}>
          字体型号
        </div>
        <select
          value={fontFamily}
          onChange={(e) => onFontFamilyChange(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 10px',
            background: 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            borderRadius: '6px',
            color: fontColor,
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          {FONT_FAMILY_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value} style={{ background: '#333', color: '#fff' }}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <input
          type="checkbox"
          checked={autoStart}
          onChange={(e) => handleAutoStartChange(e.target.checked)}
          style={{ accentColor: '#64b4ff' }}
        />
        <span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.7)' }}>开机自启动</span>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <input
          type="checkbox"
          checked={deleteConfirm}
          onChange={(e) => onDeleteConfirmChange(e.target.checked)}
          style={{ accentColor: '#64b4ff' }}
        />
        <span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.7)' }}>误删提醒</span>
      </div>
      
      <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.4)' }}>
        快捷键: Ctrl+Shift+T 显示/隐藏窗口
      </div>
    </div>
  )
}