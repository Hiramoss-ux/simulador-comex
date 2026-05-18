import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ExternalLink, Filter, Lightbulb, Search, Target } from 'lucide-react';
import { CATEGORIAS_ESTUDO, ESTUDOS_CASO } from '../data/estudosCaso';

const DIFICULDADES = [
  { id: '', label: 'Todos os niveis' },
  { id: 'intermediario', label: 'Intermediario' },
  { id: 'avancado', label: 'Avancado' },
];

function getCategoria(id) {
  return CATEGORIAS_ESTUDO.find(item => item.id === id) || CATEGORIAS_ESTUDO[0];
}

function normalize(value) {
  return String(value || '').toLowerCase();
}

function buildCaseText(caso) {
  return [
    caso.titulo,
    caso.subtitulo,
    caso.foco,
    caso.resumo,
    caso.contexto.join(' '),
    caso.atores.join(' '),
    caso.licoes.join(' '),
  ].join(' ');
}

function CaseBadge({ children, color, background }) {
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      borderRadius: 999,
      padding: '3px 9px',
      fontSize: 11,
      fontWeight: 700,
      color,
      background,
    }}>
      {children}
    </span>
  );
}

export default function EstudosCaso() {
  const [busca, setBusca] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [dificuldadeFiltro, setDificuldadeFiltro] = useState('');
  const [selectedId, setSelectedId] = useState(ESTUDOS_CASO[0]?.id);
  const [decisoesMarcadas, setDecisoesMarcadas] = useState({});

  const resultados = useMemo(() => {
    const q = normalize(busca).trim();
    return ESTUDOS_CASO.filter(caso => {
      if (categoriaFiltro && caso.categoria !== categoriaFiltro) return false;
      if (dificuldadeFiltro && caso.dificuldade !== dificuldadeFiltro) return false;
      if (!q) return true;
      return normalize(buildCaseText(caso)).includes(q);
    });
  }, [busca, categoriaFiltro, dificuldadeFiltro]);

  const selected = useMemo(() => {
    return ESTUDOS_CASO.find(caso => caso.id === selectedId) || resultados[0] || ESTUDOS_CASO[0];
  }, [resultados, selectedId]);

  const categoria = getCategoria(selected?.categoria);
  const selectedChecks = decisoesMarcadas[selected?.id] || [];
  const progresso = selected?.decisoes.length
    ? Math.round((selectedChecks.length / selected.decisoes.length) * 100)
    : 0;

  const toggleDecisao = (index) => {
    if (!selected) return;
    setDecisoesMarcadas(prev => {
      const current = prev[selected.id] || [];
      const next = current.includes(index)
        ? current.filter(item => item !== index)
        : [...current, index];
      return { ...prev, [selected.id]: next };
    });
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41', display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookOpen size={20} color="#1351B4" /> Estudos de Caso COMEX
        </h2>
        <p style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
          Casos guiados para conectar regulacao, estrategia, custo, risco e decisao operacional.
        </p>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-body" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 240, position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#777' }} />
            <input
              className="gov-input"
              style={{ paddingLeft: 32 }}
              placeholder="Buscar por tema, produto, risco ou instrumento..."
              value={busca}
              onChange={event => setBusca(event.target.value)}
            />
          </div>

          <select className="gov-input" style={{ width: 230 }} value={categoriaFiltro} onChange={event => setCategoriaFiltro(event.target.value)}>
            <option value="">Todas as categorias</option>
            {CATEGORIAS_ESTUDO.map(item => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>

          <select className="gov-input" style={{ width: 180 }} value={dificuldadeFiltro} onChange={event => setDificuldadeFiltro(event.target.value)}>
            {DIFICULDADES.map(item => (
              <option key={item.id || 'all'} value={item.id}>{item.label}</option>
            ))}
          </select>

          {(busca || categoriaFiltro || dificuldadeFiltro) && (
            <button className="gov-btn gov-btn-secondary gov-btn-sm" type="button" onClick={() => {
              setBusca('');
              setCategoriaFiltro('');
              setDificuldadeFiltro('');
            }}>
              Limpar
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <button
          type="button"
          onClick={() => setCategoriaFiltro('')}
          style={{
            padding: '5px 12px',
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            border: categoriaFiltro === '' ? '2px solid #1351B4' : '1px solid #D4D9E0',
            background: categoriaFiltro === '' ? '#E0EDFF' : '#fff',
            color: categoriaFiltro === '' ? '#1351B4' : '#555',
          }}
        >
          Todos ({ESTUDOS_CASO.length})
        </button>
        {CATEGORIAS_ESTUDO.map(item => {
          const ativo = categoriaFiltro === item.id;
          const count = ESTUDOS_CASO.filter(caso => caso.categoria === item.id).length;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategoriaFiltro(ativo ? '' : item.id)}
              style={{
                padding: '5px 12px',
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                border: ativo ? `2px solid ${item.cor}` : '1px solid #D4D9E0',
                background: ativo ? item.bg : '#fff',
                color: ativo ? item.cor : '#555',
              }}
            >
              {item.label} ({count})
            </button>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 360px) 1fr', gap: 18, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 10 }}>
          <div style={{ fontSize: 13, color: '#555', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Filter size={14} /> {resultados.length} caso{resultados.length !== 1 ? 's' : ''} encontrado{resultados.length !== 1 ? 's' : ''}
          </div>

          {resultados.map(caso => {
            const meta = getCategoria(caso.categoria);
            const ativo = selected?.id === caso.id;
            return (
              <button
                key={caso.id}
                type="button"
                onClick={() => setSelectedId(caso.id)}
                className="gov-card"
                style={{
                  padding: 14,
                  border: ativo ? `2px solid ${meta.cor}` : '1px solid #D9E3F0',
                  borderLeft: `5px solid ${meta.cor}`,
                  textAlign: 'left',
                  cursor: 'pointer',
                  boxShadow: ativo ? '0 8px 18px rgba(7, 29, 65, 0.08)' : undefined,
                }}
              >
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                  <CaseBadge color={meta.cor} background={meta.bg}>{meta.label}</CaseBadge>
                  <CaseBadge color="#555" background="#F1F5F9">{caso.dificuldade}</CaseBadge>
                  <CaseBadge color="#555" background="#F1F5F9">{caso.tempo}</CaseBadge>
                </div>
                <h3 style={{ fontSize: 14, margin: 0, color: '#071D41' }}>{caso.titulo}</h3>
                <p style={{ fontSize: 12, color: '#555', lineHeight: 1.5, margin: '6px 0 0' }}>{caso.subtitulo}</p>
              </button>
            );
          })}
        </div>

        {selected && (
          <div style={{ display: 'grid', gap: 16 }}>
            <section className="gov-card" style={{ overflow: 'hidden' }}>
              <div style={{ height: 8, background: `linear-gradient(90deg, ${categoria.cor}, ${categoria.bg})` }} />
              <div className="gov-card-body" style={{ display: 'grid', gap: 14 }}>
                <div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                    <CaseBadge color={categoria.cor} background={categoria.bg}>{categoria.label}</CaseBadge>
                    <CaseBadge color="#071D41" background="#EEF2F7">{selected.foco}</CaseBadge>
                  </div>
                  <h3 style={{ fontSize: 22, color: '#071D41', margin: 0 }}>{selected.titulo}</h3>
                  <p style={{ fontSize: 14, color: '#555', lineHeight: 1.6, margin: '8px 0 0' }}>{selected.resumo}</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                  <div style={{ padding: 12, borderRadius: 8, background: '#F8FAFC' }}>
                    <strong style={{ display: 'block', color: '#071D41', fontSize: 12 }}>Dilema central</strong>
                    <span style={{ fontSize: 13, color: '#333', lineHeight: 1.5 }}>{selected.dilema}</span>
                  </div>
                  <div style={{ padding: 12, borderRadius: 8, background: '#F8FAFC' }}>
                    <strong style={{ display: 'block', color: '#071D41', fontSize: 12 }}>Atores envolvidos</strong>
                    <span style={{ fontSize: 13, color: '#333', lineHeight: 1.5 }}>{selected.atores.join(', ')}</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="gov-card">
              <div className="gov-card-header">
                <h3>Contexto essencial</h3>
              </div>
              <div className="gov-card-body" style={{ display: 'grid', gap: 8 }}>
                {selected.contexto.map(item => (
                  <div key={item} style={{ display: 'flex', gap: 8, fontSize: 13, color: '#333', lineHeight: 1.5 }}>
                    <CheckCircle2 size={16} color={categoria.cor} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="gov-card">
              <div className="gov-card-header">
                <h3>Linha do tempo do caso</h3>
              </div>
              <div className="gov-card-body" style={{ display: 'grid', gap: 10 }}>
                {selected.linhaDoTempo.map((item, index) => (
                  <div key={`${item.ano}-${index}`} style={{ display: 'grid', gridTemplateColumns: '82px 1fr', gap: 12, alignItems: 'start' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: categoria.cor, background: categoria.bg, borderRadius: 6, padding: '5px 8px', textAlign: 'center' }}>
                      {item.ano}
                    </span>
                    <p style={{ margin: 0, fontSize: 13, color: '#333', lineHeight: 1.6 }}>{item.evento}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="gov-card">
              <div className="gov-card-header">
                <h3>Simulador de decisao</h3>
              </div>
              <div className="gov-card-body" style={{ display: 'grid', gap: 14 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
                    <strong style={{ fontSize: 13, color: '#071D41' }}>Checklist estrategico</strong>
                    <span style={{ fontSize: 12, color: '#555' }}>{progresso}% estruturado</span>
                  </div>
                  <div style={{ height: 8, borderRadius: 99, background: '#E5E7EB', overflow: 'hidden' }}>
                    <span style={{ display: 'block', height: '100%', width: `${progresso}%`, background: categoria.cor }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gap: 8 }}>
                  {selected.decisoes.map((item, index) => {
                    const checked = selectedChecks.includes(index);
                    return (
                      <label
                        key={item}
                        style={{
                          display: 'flex',
                          gap: 10,
                          alignItems: 'flex-start',
                          padding: 10,
                          borderRadius: 8,
                          border: checked ? `1px solid ${categoria.cor}` : '1px solid #E5E7EB',
                          background: checked ? categoria.bg : '#fff',
                          cursor: 'pointer',
                        }}
                      >
                        <input type="checkbox" checked={checked} onChange={() => toggleDecisao(index)} />
                        <span style={{ fontSize: 13, color: '#333', lineHeight: 1.5 }}>{item}</span>
                      </label>
                    );
                  })}
                </div>

                <div style={{ padding: 12, borderRadius: 8, background: '#FFF8E1', display: 'flex', gap: 10 }}>
                  <Target size={18} color="#8A6D00" />
                  <div>
                    <strong style={{ display: 'block', color: '#5C4600', fontSize: 12 }}>Exercicio aplicado</strong>
                    <p style={{ margin: '4px 0 0', color: '#4B3A00', fontSize: 13, lineHeight: 1.5 }}>{selected.exercicio}</p>
                  </div>
                </div>
              </div>
            </section>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
              <section className="gov-card">
                <div className="gov-card-header">
                  <h3>Riscos para discutir</h3>
                </div>
                <div className="gov-card-body" style={{ display: 'grid', gap: 8 }}>
                  {selected.riscos.map(item => (
                    <p key={item} style={{ margin: 0, fontSize: 13, color: '#333', lineHeight: 1.5 }}>- {item}</p>
                  ))}
                </div>
              </section>

              <section className="gov-card">
                <div className="gov-card-header">
                  <h3>Licoes do caso</h3>
                </div>
                <div className="gov-card-body" style={{ display: 'grid', gap: 8 }}>
                  {selected.licoes.map(item => (
                    <div key={item} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <Lightbulb size={16} color="#B45309" />
                      <p style={{ margin: 0, fontSize: 13, color: '#333', lineHeight: 1.5 }}>{item}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <section className="gov-card">
              <div className="gov-card-header">
                <h3>Fontes oficiais e leitura complementar</h3>
              </div>
              <div className="gov-card-body" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {selected.fontes.map(fonte => (
                  <a
                    key={fonte.url}
                    href={fonte.url}
                    target="_blank"
                    rel="noreferrer"
                    className="gov-btn gov-btn-secondary gov-btn-sm"
                    style={{ textDecoration: 'none' }}
                  >
                    {fonte.label} <ExternalLink size={13} />
                  </a>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
