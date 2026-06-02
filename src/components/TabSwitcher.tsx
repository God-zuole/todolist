interface TabSwitcherProps {
  activeTab: 'todo' | 'done'
  onSwitch: (tab: 'todo' | 'done') => void
  todoCount: number
  doneCount: number
  fontColor: string
}

export function TabSwitcher({ activeTab, onSwitch, todoCount, doneCount, fontColor }: TabSwitcherProps) {
  return (
    <div style={{
      display: 'flex',
      gap: '4px',
      padding: '8px 0',
      marginBottom: '12px',
    }}>
      <button
        onClick={() => onSwitch('todo')}
        style={{
          flex: 1,
          padding: '10px 16px',
          fontSize: '14px',
          fontWeight: activeTab === 'todo' ? 'bold' : 'normal',
          borderRadius: '8px',
          background: activeTab === 'todo'
            ? 'rgba(255, 255, 255, 0.15)'
            : 'rgba(255, 255, 255, 0.05)',
          color: activeTab === 'todo' ? fontColor : 'rgba(255, 255, 255, 0.5)',
          border: activeTab === 'todo'
            ? '1px solid rgba(255, 255, 255, 0.2)'
            : '1px solid transparent',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        }}
      >
        Todo List ({todoCount})
      </button>
      <button
        onClick={() => onSwitch('done')}
        style={{
          flex: 1,
          padding: '10px 16px',
          fontSize: '14px',
          fontWeight: activeTab === 'done' ? 'bold' : 'normal',
          borderRadius: '8px',
          background: activeTab === 'done'
            ? 'rgba(255, 255, 255, 0.15)'
            : 'rgba(255, 255, 255, 0.05)',
          color: activeTab === 'done' ? fontColor : 'rgba(255, 255, 255, 0.5)',
          border: activeTab === 'done'
            ? '1px solid rgba(255, 255, 255, 0.2)'
            : '1px solid transparent',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        }}
      >
        Done List ({doneCount})
      </button>
    </div>
  )
}