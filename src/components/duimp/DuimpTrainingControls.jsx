export function DuimpTrainingTabSwitcher({ tabs, activeSection, onSelect }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 8, minWidth: 0 }}>
      {tabs.map(tab => {
        const active = activeSection === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelect(tab.id)}
            style={{
              padding: '10px 12px',
              borderRadius: 12,
              border: active ? '2px solid #1351B4' : '1px solid #D9E3F0',
              background: active ? '#F0F6FF' : '#fff',
              color: '#071D41',
              textAlign: 'left',
              cursor: 'pointer',
              minWidth: 0,
            }}
          >
            <strong style={{ display: 'block', fontSize: 13 }}>{tab.label}</strong>
            <span style={{ display: 'block', marginTop: 2, color: '#555', fontSize: 11 }}>{tab.detail}</span>
          </button>
        );
      })}
    </div>
  );
}

export function DuimpMissionShortcuts({ shortcuts, onSelect, title }) {
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <strong style={{ color: '#071D41', fontSize: 13 }}>{title}</strong>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 8, minWidth: 0 }}>
        {shortcuts.map(shortcut => (
          <button
            key={shortcut.id}
            type="button"
            onClick={() => onSelect(shortcut)}
            style={{
              padding: 10,
              borderRadius: 10,
              border: '1px solid #BFDBFE',
              background: '#fff',
              color: '#071D41',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: 12,
              lineHeight: 1.35,
              minWidth: 0,
            }}
          >
            <strong style={{ display: 'block', marginBottom: 3 }}>{shortcut.label}</strong>
            <span style={{ color: '#475569' }}>{shortcut.detail}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
