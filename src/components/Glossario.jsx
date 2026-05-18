import React, { useState, useMemo } from 'react';
import { Search, BookOpen, ChevronDown, ChevronUp, Tag } from 'lucide-react';
import { GLOSSARIO, DISCIPLINAS } from '../data/glossario';

export default function Glossario() {
  const [busca, setBusca] = useState('');
  const [disciplinaFiltro, setDisciplinaFiltro] = useState('');
  const [expandido, setExpandido] = useState(null);

  const resultados = useMemo(() => {
    const q = busca.toLowerCase().trim();
    return GLOSSARIO.filter(item => {
      if (disciplinaFiltro && item.disciplina !== disciplinaFiltro) return false;
      if (!q) return true;
      return (
        item.termo.toLowerCase().includes(q) ||
        (item.sigla && item.sigla.toLowerCase().includes(q)) ||
        item.definicao.toLowerCase().includes(q) ||
        (item.exemploPratico && item.exemploPratico.toLowerCase().includes(q)) ||
        (item.tags && item.tags.some(t => t.includes(q)))
      );
    });
  }, [busca, disciplinaFiltro]);

  const toggle = (id) => setExpandido(prev => prev === id ? null : id);

  const discAtual = DISCIPLINAS.find(d => d.id === disciplinaFiltro);

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41', display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookOpen size={20} color="#1351B4" /> Glossário de Comércio Exterior
        </h2>
        <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
          {GLOSSARIO.length} termos organizados por disciplina — consulte definições, exemplos práticos e siglas.
        </p>
      </div>

      {/* Filtros */}
      <div className="gov-card" style={{ padding: 16, marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#888' }} />
            <input
              className="gov-input"
              style={{ paddingLeft: 32 }}
              placeholder="Buscar termo, sigla ou definição..."
              value={busca}
              onChange={e => setBusca(e.target.value)}
            />
          </div>
          <select
            className="gov-input"
            style={{ width: 260 }}
            value={disciplinaFiltro}
            onChange={e => setDisciplinaFiltro(e.target.value)}
          >
            <option value="">Todas as disciplinas</option>
            {DISCIPLINAS.map(d => (
              <option key={d.id} value={d.id}>{d.label}</option>
            ))}
          </select>
          {(busca || disciplinaFiltro) && (
            <button className="gov-btn gov-btn-secondary gov-btn-sm" onClick={() => { setBusca(''); setDisciplinaFiltro(''); }}>
              Limpar
            </button>
          )}
        </div>
      </div>

      {/* Chips de disciplina */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <button
          onClick={() => setDisciplinaFiltro('')}
          style={{
            padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
            border: disciplinaFiltro === '' ? '2px solid #1351B4' : '1px solid #D4D9E0',
            background: disciplinaFiltro === '' ? '#E0EDFF' : '#fff', color: disciplinaFiltro === '' ? '#1351B4' : '#555',
          }}
        >
          Todos ({GLOSSARIO.length})
        </button>
        {DISCIPLINAS.map(d => {
          const count = GLOSSARIO.filter(g => g.disciplina === d.id).length;
          const ativo = disciplinaFiltro === d.id;
          return (
            <button
              key={d.id}
              onClick={() => setDisciplinaFiltro(ativo ? '' : d.id)}
              style={{
                padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                border: ativo ? `2px solid ${d.cor}` : '1px solid #D4D9E0',
                background: ativo ? d.bg : '#fff', color: ativo ? d.cor : '#555',
              }}
            >
              {d.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Resultado */}
      <div style={{ marginBottom: 12, fontSize: 13, color: '#555' }}>
        {resultados.length > 0
          ? <>{resultados.length} termo{resultados.length !== 1 ? 's' : ''} encontrado{resultados.length !== 1 ? 's' : ''}{discAtual ? ` em "${discAtual.label}"` : ''}</>
          : <span style={{ color: '#E52207' }}>Nenhum termo encontrado para "{busca}".</span>
        }
      </div>

      {/* Lista de termos */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {resultados.map(item => {
          const disc = DISCIPLINAS.find(d => d.id === item.disciplina);
          const aberto = expandido === item.id;
          return (
            <div
              key={item.id}
              className="gov-card"
              style={{ padding: 0, overflow: 'hidden', border: aberto ? `2px solid ${disc?.cor || '#1351B4'}` : undefined }}
            >
              <button
                onClick={() => toggle(item.id)}
                style={{
                  width: '100%', textAlign: 'left', padding: '14px 16px', background: 'transparent',
                  border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: '#071D41' }}>{item.termo}</span>
                    {item.sigla && item.sigla !== item.termo && (
                      <span style={{ fontSize: 12, fontWeight: 600, padding: '2px 8px', borderRadius: 4, background: disc?.bg || '#E0EDFF', color: disc?.cor || '#1351B4' }}>
                        {item.sigla}
                      </span>
                    )}
                    {disc && (
                      <span style={{ fontSize: 11, color: disc.cor, background: disc.bg, padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>
                        {disc.label}
                      </span>
                    )}
                  </div>
                  {!aberto && (
                    <p style={{ fontSize: 13, color: '#555', margin: '4px 0 0', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '80%' }}>
                      {item.definicao}
                    </p>
                  )}
                </div>
                {aberto ? <ChevronUp size={18} color="#555" /> : <ChevronDown size={18} color="#555" />}
              </button>

              {aberto && (
                <div style={{ padding: '0 16px 16px', borderTop: `1px solid ${disc?.bg || '#eee'}` }}>
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#071D41', textTransform: 'uppercase', marginBottom: 6 }}>Definição</div>
                    <p style={{ fontSize: 14, color: '#333', lineHeight: 1.7, margin: 0 }}>{item.definicao}</p>
                  </div>

                  {item.exemploPratico && (
                    <div style={{ marginTop: 14, padding: 12, background: disc?.bg || '#E0EDFF', borderRadius: 8 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: disc?.cor || '#1351B4', marginBottom: 4 }}>💡 Exemplo Prático</div>
                      <p style={{ fontSize: 13, color: '#333', lineHeight: 1.6, margin: 0 }}>{item.exemploPratico}</p>
                    </div>
                  )}

                  {item.tags && item.tags.length > 0 && (
                    <div style={{ marginTop: 12, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <Tag size={12} color="#888" />
                      {item.tags.map(tag => (
                        <button
                          key={tag}
                          onClick={() => { setBusca(tag); setExpandido(null); }}
                          style={{
                            fontSize: 11, padding: '2px 8px', borderRadius: 10, border: '1px solid #D4D9E0',
                            background: '#F8FAFB', color: '#555', cursor: 'pointer',
                          }}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {resultados.length === 0 && busca && (
        <div style={{ textAlign: 'center', padding: 40, color: '#888' }}>
          <BookOpen size={40} style={{ opacity: 0.3, marginBottom: 12 }} />
          <p>Nenhum termo encontrado para "<strong>{busca}</strong>".</p>
          <button className="gov-btn gov-btn-sm gov-btn-outline" onClick={() => setBusca('')}>Limpar busca</button>
        </div>
      )}
    </div>
  );
}
