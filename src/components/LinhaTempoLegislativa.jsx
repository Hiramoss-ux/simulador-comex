import React, { useMemo, useState } from 'react';
import { BookOpen, CalendarDays, ExternalLink, Filter, Lightbulb, Search, Target } from 'lucide-react';
import { CATEGORIAS_LEGISLATIVAS, LINHA_TEMPO_LEGISLATIVA } from '../data/linhaTempoLegislativa';

const PERIODOS = [
  { id: '', label: 'Todos os periodos' },
  { id: 'base', label: '1960-2009' },
  { id: 'modernizacao', label: '2010-2019' },
  { id: 'atual', label: '2020+' },
];

function getCategoria(id) {
  return CATEGORIAS_LEGISLATIVAS.find(item => item.id === id) || CATEGORIAS_LEGISLATIVAS[0];
}

function parseAno(value) {
  const match = String(value).match(/\d{4}/);
  return match ? Number(match[0]) : 0;
}

function periodoMatch(ano, periodo) {
  if (!periodo) return true;
  if (periodo === 'base') return ano <= 2009;
  if (periodo === 'modernizacao') return ano >= 2010 && ano <= 2019;
  if (periodo === 'atual') return ano >= 2020;
  return true;
}

function normalize(value) {
  return String(value || '').toLowerCase();
}

function itemText(item) {
  return [
    item.ano,
    item.titulo,
    item.orgao,
    item.tipo,
    item.resumo,
    item.impacto,
    item.modulos.join(' '),
  ].join(' ');
}

function Badge({ children, color, background }) {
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

export default function LinhaTempoLegislativa({ navigateTo }) {
  const [busca, setBusca] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [periodoFiltro, setPeriodoFiltro] = useState('');
  const [selectedId, setSelectedId] = useState('decreto-660-1992');

  const itens = useMemo(() => {
    const q = normalize(busca).trim();
    return LINHA_TEMPO_LEGISLATIVA
      .filter(item => {
        const ano = parseAno(item.ano);
        if (categoriaFiltro && item.categoria !== categoriaFiltro) return false;
        if (!periodoMatch(ano, periodoFiltro)) return false;
        if (!q) return true;
        return normalize(itemText(item)).includes(q);
      })
      .sort((a, b) => parseAno(a.ano) - parseAno(b.ano));
  }, [busca, categoriaFiltro, periodoFiltro]);

  const selected = useMemo(() => {
    return LINHA_TEMPO_LEGISLATIVA.find(item => item.id === selectedId) || itens[0] || LINHA_TEMPO_LEGISLATIVA[0];
  }, [itens, selectedId]);

  const categoria = getCategoria(selected?.categoria);
  const totalPorCategoria = useMemo(() => {
    return CATEGORIAS_LEGISLATIVAS.reduce((acc, item) => {
      acc[item.id] = LINHA_TEMPO_LEGISLATIVA.filter(evento => evento.categoria === item.id).length;
      return acc;
    }, {});
  }, []);

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41', display: 'flex', alignItems: 'center', gap: 8 }}>
          <CalendarDays size={20} color="#1351B4" /> Linha do Tempo Legislativa
        </h2>
        <p style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
          Marcos normativos e institucionais que explicam a evolucao do COMEX brasileiro e seus reflexos no simulador.
        </p>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-body" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 240, position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#777' }} />
            <input
              className="gov-input"
              style={{ paddingLeft: 32 }}
              placeholder="Buscar por norma, orgao, modulo ou tema..."
              value={busca}
              onChange={event => setBusca(event.target.value)}
            />
          </div>

          <select className="gov-input" style={{ width: 230 }} value={categoriaFiltro} onChange={event => setCategoriaFiltro(event.target.value)}>
            <option value="">Todas as categorias</option>
            {CATEGORIAS_LEGISLATIVAS.map(item => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>

          <select className="gov-input" style={{ width: 170 }} value={periodoFiltro} onChange={event => setPeriodoFiltro(event.target.value)}>
            {PERIODOS.map(item => (
              <option key={item.id || 'todos'} value={item.id}>{item.label}</option>
            ))}
          </select>

          {(busca || categoriaFiltro || periodoFiltro) && (
            <button className="gov-btn gov-btn-secondary gov-btn-sm" type="button" onClick={() => {
              setBusca('');
              setCategoriaFiltro('');
              setPeriodoFiltro('');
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
          Todos ({LINHA_TEMPO_LEGISLATIVA.length})
        </button>
        {CATEGORIAS_LEGISLATIVAS.map(item => {
          const active = categoriaFiltro === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategoriaFiltro(active ? '' : item.id)}
              style={{
                padding: '5px 12px',
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                border: active ? `2px solid ${item.cor}` : '1px solid #D4D9E0',
                background: active ? item.bg : '#fff',
                color: active ? item.cor : '#555',
              }}
            >
              {item.label} ({totalPorCategoria[item.id] || 0})
            </button>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 46%) minmax(300px, 1fr)', gap: 18, alignItems: 'start' }}>
        <section className="gov-card">
          <div className="gov-card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Filter size={16} /> {itens.length} marco{itens.length !== 1 ? 's' : ''}
            </h3>
          </div>
          <div className="gov-card-body" style={{ display: 'grid', gap: 0 }}>
            {itens.map((item, index) => {
              const meta = getCategoria(item.categoria);
              const active = selected?.id === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '82px 1fr',
                    gap: 12,
                    width: '100%',
                    border: 'none',
                    borderLeft: active ? `4px solid ${meta.cor}` : '4px solid transparent',
                    borderBottom: index === itens.length - 1 ? 'none' : '1px solid #E5E7EB',
                    background: active ? meta.bg : '#fff',
                    textAlign: 'left',
                    padding: '13px 10px',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'grid', justifyItems: 'center', gap: 6 }}>
                    <span style={{ color: meta.cor, fontSize: 18, fontWeight: 900 }}>{item.ano}</span>
                    <span style={{ width: 12, height: 12, borderRadius: 99, background: meta.cor }} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                      <Badge color={meta.cor} background={meta.bg}>{meta.label}</Badge>
                      <Badge color="#555" background="#F1F5F9">{item.tipo}</Badge>
                    </div>
                    <strong style={{ display: 'block', color: '#071D41', fontSize: 14 }}>{item.titulo}</strong>
                    <p style={{ margin: '5px 0 0', color: '#555', fontSize: 12, lineHeight: 1.5 }}>{item.resumo}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {selected && (
          <section className="gov-card" style={{ overflow: 'hidden' }}>
            <div style={{ height: 8, background: `linear-gradient(90deg, ${categoria.cor}, ${categoria.bg})` }} />
            <div className="gov-card-body" style={{ display: 'grid', gap: 16 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                  <Badge color={categoria.cor} background={categoria.bg}>{categoria.label}</Badge>
                  <Badge color="#071D41" background="#EEF2F7">{selected.orgao}</Badge>
                  <Badge color="#555" background="#F1F5F9">{selected.ano}</Badge>
                </div>
                <h3 style={{ fontSize: 22, color: '#071D41', margin: 0 }}>{selected.titulo}</h3>
                <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.65, color: '#333' }}>{selected.resumo}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div style={{ padding: 13, borderRadius: 9, background: '#F8FAFC', border: '1px solid #E5E7EB' }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#071D41', fontSize: 13 }}>
                    <Target size={16} color={categoria.cor} /> Impacto operacional
                  </strong>
                  <p style={{ margin: '7px 0 0', fontSize: 13, lineHeight: 1.55, color: '#333' }}>{selected.impacto}</p>
                </div>

                <div style={{ padding: 13, borderRadius: 9, background: '#F8FAFC', border: '1px solid #E5E7EB' }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#071D41', fontSize: 13 }}>
                    <BookOpen size={16} color={categoria.cor} /> Antes e depois
                  </strong>
                  <p style={{ margin: '7px 0 0', fontSize: 13, lineHeight: 1.55, color: '#333' }}>
                    <strong>Antes:</strong> {selected.antesDepois.antes}
                  </p>
                  <p style={{ margin: '5px 0 0', fontSize: 13, lineHeight: 1.55, color: '#333' }}>
                    <strong>Depois:</strong> {selected.antesDepois.depois}
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 10 }}>
                <strong style={{ fontSize: 13, color: '#071D41' }}>Modulos do simulador relacionados</strong>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {selected.modulos.map(modulo => (
                    <button
                      key={modulo}
                      type="button"
                      className="gov-btn gov-btn-secondary gov-btn-sm"
                      onClick={() => navigateTo?.(modulo)}
                    >
                      {modulo}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ padding: 14, borderRadius: 10, background: '#FFF8E1', display: 'grid', gap: 8 }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#5C4600', fontSize: 13 }}>
                  <Lightbulb size={17} /> Perguntas para estudo
                </strong>
                {selected.perguntas.map(pergunta => (
                  <p key={pergunta} style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: '#4B3A00' }}>
                    - {pergunta}
                  </p>
                ))}
              </div>

              <a
                href={selected.fonte.url}
                target="_blank"
                rel="noreferrer"
                className="gov-btn gov-btn-primary"
                style={{ justifySelf: 'start', textDecoration: 'none' }}
              >
                Abrir fonte oficial <ExternalLink size={14} />
              </a>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
