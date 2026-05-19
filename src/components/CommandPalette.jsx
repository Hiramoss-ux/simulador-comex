import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { MODULE_DEFINITIONS } from '../navigation/appNavigation';

const allModules = Object.entries(MODULE_DEFINITIONS).map(([key, def]) => ({
  key,
  label: def.label,
  searchText: (def.label + ' ' + key).toLowerCase(),
}));

export default function CommandPalette({ onNavigate }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const results = useMemo(() => {
    if (!query.trim()) return allModules.slice(0, 10);
    const q = query.toLowerCase().trim();
    return allModules
      .filter(m => m.searchText.includes(q))
      .slice(0, 10);
  }, [query]);

  // Global keyboard shortcut: Ctrl+K or /
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      }
      // "/" only when not typing in an input/textarea
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const select = useCallback((key) => {
    onNavigate?.(key);
    setOpen(false);
  }, [onNavigate]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      select(results[selectedIndex].key);
    }
  };

  if (!open) return null;

  return (
    <>
      <div
        className="command-palette-overlay"
        onClick={() => setOpen(false)}
      />
      <div className="command-palette">
        <div className="command-palette-input-row">
          <Search size={18} color="#888" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Buscar módulo... (Ctrl+K)"
            value={query}
            onChange={e => { setQuery(e.target.value); setSelectedIndex(0); }}
            onKeyDown={handleKeyDown}
            className="command-palette-input"
            aria-label="Buscar módulo"
          />
          <kbd className="command-palette-kbd">ESC</kbd>
        </div>
        <div className="command-palette-results">
          {results.length === 0 && (
            <div className="command-palette-empty">Nenhum módulo encontrado</div>
          )}
          {results.map((mod, i) => (
            <button
              key={mod.key}
              type="button"
              className={`command-palette-item ${i === selectedIndex ? 'selected' : ''}`}
              onClick={() => select(mod.key)}
              onMouseEnter={() => setSelectedIndex(i)}
            >
              <span>{mod.label}</span>
              <ArrowRight size={14} />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
