import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { rotularTEC } from '../services/ncmTecService';

function normalize(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function formatNcm(ncm) {
  if (!ncm) return '';
  return `${ncm.code} - ${ncm.desc}`;
}

export default function NCMCombobox({
  value = '',
  ncmList = [],
  onSelect,
  error = false,
  placeholder = 'Digite NCM ou descrição...',
  maxResults = 30,
}) {
  const wrapperRef = useRef(null);
  const selectedNcm = useMemo(() => ncmList.find(item => item.code === value) || null, [ncmList, value]);
  const [query, setQuery] = useState(() => formatNcm(selectedNcm) || value);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setQuery(formatNcm(selectedNcm) || value || '');
  }, [selectedNcm, value]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (!wrapperRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const results = useMemo(() => {
    const term = normalize(query);
    if (term.length < 2) return [];

    const codeTerm = term.replace(/\D/g, '');
    const scored = [];

    for (const item of ncmList) {
      const code = String(item.code || '');
      const desc = normalize(item.desc);
      const codeMatch = codeTerm && code.startsWith(codeTerm);
      const textMatch = desc.includes(term);
      if (!codeMatch && !textMatch) continue;

      scored.push({
        item,
        score: code === codeTerm ? 0 : codeMatch ? 1 : desc.startsWith(term) ? 2 : 3,
      });

      if (scored.length >= maxResults * 3) break;
    }

    return scored
      .sort((a, b) => a.score - b.score || a.item.code.localeCompare(b.item.code))
      .slice(0, maxResults)
      .map(result => result.item);
  }, [maxResults, ncmList, query]);

  const selectNcm = (ncm) => {
    setQuery(formatNcm(ncm));
    setOpen(false);
    onSelect?.(ncm);
  };

  const clearSelection = () => {
    setQuery('');
    setOpen(false);
    onSelect?.(null);
  };

  const selectFirstResult = () => {
    if (results[0]) selectNcm(results[0]);
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} />
        <input
          className={`gov-input ${error ? 'error' : ''}`}
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          value={query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={event => {
            setQuery(event.target.value);
            setOpen(true);
            if (!event.target.value) onSelect?.(null);
          }}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault();
              selectFirstResult();
            }
            if (event.key === 'Escape') setOpen(false);
          }}
          style={{ paddingLeft: 34, paddingRight: 34 }}
        />
        {query && (
          <button
            type="button"
            aria-label="Limpar NCM"
            onClick={clearSelection}
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              border: 'none',
              background: 'transparent',
              color: '#64748B',
              cursor: 'pointer',
              padding: 4,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {open && query.trim().length >= 2 && (
        <div
          role="listbox"
          style={{
            position: 'absolute',
            zIndex: 30,
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            maxHeight: 280,
            overflowY: 'auto',
            border: '1px solid #D9E3F0',
            borderRadius: 10,
            background: '#fff',
            boxShadow: '0 12px 28px rgba(15, 23, 42, 0.16)',
          }}
        >
          {results.length === 0 ? (
            <div style={{ padding: 12, color: '#64748B', fontSize: 12 }}>
              Nenhuma NCM encontrada. Tente buscar pelo código ou por termos da descrição.
            </div>
          ) : (
            results.map(item => (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={item.code === value}
                onClick={() => selectNcm(item)}
                style={{
                  width: '100%',
                  padding: '9px 11px',
                  border: 'none',
                  borderBottom: '1px solid #EEF2F7',
                  background: item.code === value ? '#F0F6FF' : '#fff',
                  color: '#071D41',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: 12,
                  lineHeight: 1.35,
                }}
              >
                <strong style={{ display: 'block', fontFamily: 'monospace', color: '#1351B4' }}>{item.code}</strong>
                <span>{item.desc}</span>
              </button>
            ))
          )}
        </div>
      )}

      {selectedNcm && (
        <div style={{ marginTop: 6, fontSize: 11, color: '#475569', lineHeight: 1.35 }}>
          IPI: {selectedNcm.ipiOriginal ?? selectedNcm.ipi ?? 0}% | TEC: {rotularTEC(selectedNcm)} | Unidade: {selectedNcm.unit || 'KG'}
        </div>
      )}
    </div>
  );
}
