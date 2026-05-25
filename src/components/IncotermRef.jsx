import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Package, Plane, Ship, Truck } from 'lucide-react';
import { incoterms } from '../data/comexReferenceData';

const GROUP_COLORS = {
  E: { bg: '#FDE8E8', border: '#E52207', text: '#6C1107', label: 'Grupo E - Partida' },
  F: { bg: '#FFF3CD', border: '#D4A900', text: '#664D03', label: 'Grupo F - Transporte nao pago' },
  C: { bg: '#E0EDFF', border: '#1351B4', text: '#1A3968', label: 'Grupo C - Transporte pago' },
  D: { bg: '#E6F4EA', border: '#168821', text: '#0A4A14', label: 'Grupo D - Chegada' },
};

const MODAL_OPTIONS = [
  { value: 'multimodal', label: 'Multimodal / qualquer via', icon: Package },
  { value: 'maritimo', label: 'Maritimo ou fluvial', icon: Ship },
  { value: 'aereo', label: 'Aereo', icon: Plane },
  { value: 'rodoviario', label: 'Rodoviario', icon: Truck },
];

const RISK_POINTS = {
  EXW: 0,
  FCA: 1,
  FAS: 2,
  FOB: 3,
  CFR: 3,
  CIF: 3,
  CPT: 1,
  CIP: 1,
  DAP: 5,
  DPU: 6,
  DDP: 7,
};

const COST_POINTS = {
  EXW: 0,
  FCA: 2,
  FAS: 2,
  FOB: 3,
  CFR: 4,
  CIF: 5,
  CPT: 4,
  CIP: 5,
  DAP: 6,
  DPU: 7,
  DDP: 8,
};

const FLOW_STEPS = [
  'Fabrica',
  'Despacho exportacao',
  'Terminal origem',
  'Embarque',
  'Frete internacional',
  'Destino',
  'Descarga',
  'Despacho importacao',
  'Entrega final',
];

const RESPONSIBILITIES = [
  { key: 'embalagem', label: 'Embalagem e marcacao', sellerUntil: 8 },
  { key: 'coleta', label: 'Coleta / frete interno origem', sellerUntil: 1 },
  { key: 'exportacao', label: 'Despacho de exportacao', sellerUntilByTerm: { EXW: -1, default: 8 } },
  { key: 'terminal', label: 'Terminal / carga na origem', sellerUntilByTerm: { EXW: -1, FCA: 1, FAS: 2, FOB: 3, default: 8 } },
  { key: 'frete', label: 'Frete internacional', sellerTerms: ['CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'] },
  { key: 'seguro', label: 'Seguro internacional', sellerTerms: ['CIF', 'CIP'] },
  { key: 'descarga', label: 'Descarga no destino', sellerTerms: ['DPU'] },
  { key: 'importacao', label: 'Despacho e tributos de importacao', sellerTerms: ['DDP'] },
];

function getTerm(sigla) {
  return incoterms.find(item => item.sigla === sigla);
}

function isMaritimeOnly(term) {
  return term.tipo === 'Maritimo' || term.tipo === 'Marítimo';
}

function termSupportsModal(term, modal) {
  if (modal === 'maritimo') return true;
  return !isMaritimeOnly(term);
}

function getRiskPoint(term) {
  return RISK_POINTS[term.sigla] ?? 0;
}

function getCostPoint(term) {
  return COST_POINTS[term.sigla] ?? 0;
}

function ownerForResponsibility(rule, term) {
  if (rule.sellerTerms) return rule.sellerTerms.includes(term.sigla) ? 'Vendedor' : 'Comprador';
  if (rule.sellerUntilByTerm) {
    const limit = rule.sellerUntilByTerm[term.sigla] ?? rule.sellerUntilByTerm.default ?? -1;
    return limit >= getCostPoint(term) ? 'Vendedor' : 'Comprador';
  }
  return getCostPoint(term) >= rule.sellerUntil ? 'Vendedor' : 'Comprador';
}

function scoreTerm(term, scenario) {
  if (!termSupportsModal(term, scenario.modal)) return -100;

  let score = 0;
  const risk = getRiskPoint(term);
  const cost = getCostPoint(term);

  if (scenario.side === 'comprador') {
    if (scenario.control === 'alto') score += cost <= 3 ? 24 : 0;
    if (scenario.control === 'medio') score += cost >= 2 && cost <= 5 ? 20 : 0;
    if (scenario.control === 'baixo') score += cost >= 5 ? 24 : 0;
  } else {
    if (scenario.control === 'alto') score += cost >= 5 ? 24 : 0;
    if (scenario.control === 'medio') score += cost >= 2 && cost <= 5 ? 20 : 0;
    if (scenario.control === 'baixo') score += cost <= 3 ? 24 : 0;
  }

  if (scenario.priority === 'risco') score += risk <= 2 ? 16 : risk <= 4 ? 10 : 4;
  if (scenario.priority === 'custo') score += cost <= 3 ? 16 : cost <= 5 ? 10 : 4;
  if (scenario.priority === 'simplicidade') score += ['FCA', 'CPT', 'CIP', 'DAP'].includes(term.sigla) ? 18 : 6;

  if (scenario.needInsurance && ['CIF', 'CIP'].includes(term.sigla)) score += 20;
  if (!scenario.needInsurance && ['CIF', 'CIP'].includes(term.sigla)) score += 2;

  if (scenario.modal !== 'maritimo' && ['FCA', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'].includes(term.sigla)) score += 8;
  if (scenario.modal === 'maritimo' && ['FOB', 'CFR', 'CIF', 'FAS'].includes(term.sigla)) score += 8;

  if (term.sigla === 'EXW') score -= 8;
  if (term.sigla === 'DDP') score -= scenario.side === 'vendedor' ? 4 : 10;

  return score;
}

function buildRecommendationReason(term, scenario) {
  const fragments = [];
  const risk = getRiskPoint(term);
  const cost = getCostPoint(term);

  if (scenario.modal !== 'maritimo' && isMaritimeOnly(term)) {
    return 'Nao recomendado para este modal.';
  }

  if (scenario.needInsurance && ['CIF', 'CIP'].includes(term.sigla)) {
    fragments.push('inclui seguro contratado pelo vendedor');
  }

  if (scenario.priority === 'simplicidade' && ['FCA', 'CPT', 'CIP', 'DAP'].includes(term.sigla)) {
    fragments.push('funciona bem em operacoes multimodais');
  }

  if (scenario.side === 'comprador') {
    fragments.push(cost <= 3 ? 'mantem controle logistico no comprador' : 'reduz tarefas logisticas do comprador');
  } else {
    fragments.push(cost >= 5 ? 'permite oferta mais completa ao comprador' : 'limita exposicao operacional do vendedor');
  }

  fragments.push(risk <= 2 ? 'risco transfere cedo' : 'risco fica mais tempo com o vendedor');
  return fragments.join('; ') + '.';
}

function getInitialScenario(activeOperation) {
  const incoterm = activeOperation?.documentos?.proforma?.incoterm
    || activeOperation?.documentos?.purchaseOrder?.incoterm
    || activeOperation?.documentos?.invoice?.incoterm
    || '';

  return {
    side: activeOperation?.tipo === 'EXPORTACAO' ? 'vendedor' : 'comprador',
    modal: incoterm && ['FOB', 'CFR', 'CIF', 'FAS'].includes(incoterm) ? 'maritimo' : 'multimodal',
    control: 'medio',
    priority: 'simplicidade',
    needInsurance: incoterm ? ['CIF', 'CIP'].includes(incoterm) : false,
    compareA: incoterm || 'FOB',
    compareB: incoterm === 'FOB' ? 'CIF' : 'DAP',
  };
}

function MiniSelect({ label, value, onChange, children }) {
  return (
    <label style={{ display: 'grid', gap: 6, fontSize: 12, fontWeight: 700, color: '#071D41' }}>
      {label}
      <select className="gov-input" value={value} onChange={event => onChange(event.target.value)}>
        {children}
      </select>
    </label>
  );
}

function TransferBar({ term }) {
  const riskPoint = getRiskPoint(term);
  const costPoint = getCostPoint(term);

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${FLOW_STEPS.length}, minmax(72px, 1fr))`, gap: 4, overflowX: 'auto' }}>
        {FLOW_STEPS.map((step, index) => {
          const riskSeller = index <= riskPoint;
          const costSeller = index <= costPoint;
          return (
            <div key={step} style={{
              minWidth: 72,
              borderRadius: 8,
              border: '1px solid #D9E3F0',
              overflow: 'hidden',
              background: '#FFF',
            }}>
              <div style={{ height: 8, background: riskSeller ? '#E52207' : '#1351B4' }} />
              <div style={{ height: 8, background: costSeller ? '#FFCD07' : '#20A4F3' }} />
              <div style={{ padding: 6, fontSize: 10, color: '#333', minHeight: 42 }}>{step}</div>
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 11, color: '#555' }}>
        <span><strong style={{ color: '#E52207' }}>Risco vendedor</strong> / <strong style={{ color: '#1351B4' }}>risco comprador</strong></span>
        <span><strong style={{ color: '#8A6D00' }}>Custo vendedor</strong> / <strong style={{ color: '#0A5C8F' }}>custo comprador</strong></span>
      </div>
    </div>
  );
}

export default function IncotermRef({ activeOperation }) {
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [scenario, setScenario] = useState(() => getInitialScenario(activeOperation));

  const filtered = useMemo(() => {
    return filter === 'ALL' ? incoterms : incoterms.filter(item => {
      if (filter === 'MARITIMO') return isMaritimeOnly(item);
      if (filter === 'TODOS') return !isMaritimeOnly(item);
      return item.grupo === filter;
    });
  }, [filter]);

  const recommendations = useMemo(() => {
    return incoterms
      .map(term => ({
        term,
        score: scoreTerm(term, scenario),
        reason: buildRecommendationReason(term, scenario),
      }))
      .filter(item => item.score > -50)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [scenario]);

  const compareA = getTerm(scenario.compareA) || incoterms[0];
  const compareB = getTerm(scenario.compareB) || incoterms[1];

  const updateScenario = (key, value) => {
    setScenario(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Incoterms 2020 - Referencia interativa</h2>
        <p style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
          Compare responsabilidades, simule cenarios e veja onde custo e risco mudam de mao.
        </p>
      </div>

      <div className="gov-card" style={{ marginBottom: 20, borderLeft: '4px solid #1351B4' }}>
        <div className="gov-card-header">
          <h3>Recomendador por cenario</h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
            <MiniSelect label="Estou negociando como" value={scenario.side} onChange={value => updateScenario('side', value)}>
              <option value="comprador">Comprador / importador</option>
              <option value="vendedor">Vendedor / exportador</option>
            </MiniSelect>

            <MiniSelect label="Modal principal" value={scenario.modal} onChange={value => updateScenario('modal', value)}>
              {MODAL_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </MiniSelect>

            <MiniSelect label="Controle logistico desejado" value={scenario.control} onChange={value => updateScenario('control', value)}>
              <option value="alto">Alto controle</option>
              <option value="medio">Controle equilibrado</option>
              <option value="baixo">Baixo controle</option>
            </MiniSelect>

            <MiniSelect label="Prioridade didatica" value={scenario.priority} onChange={value => updateScenario('priority', value)}>
              <option value="simplicidade">Simplicidade operacional</option>
              <option value="risco">Transferir risco cedo</option>
              <option value="custo">Reduzir custo assumido</option>
            </MiniSelect>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#333' }}>
            <input
              type="checkbox"
              checked={scenario.needInsurance}
              onChange={event => updateScenario('needInsurance', event.target.checked)}
            />
            Quero que o vendedor contrate seguro internacional.
          </label>

          <div className="incoterm-grid">
            {recommendations.map(({ term, score, reason }, index) => {
              const color = GROUP_COLORS[term.grupo];
              return (
                <button
                  key={term.sigla}
                  type="button"
                  className="incoterm-card"
                  onClick={() => setSelected(term)}
                  style={{ textAlign: 'left', borderLeft: `4px solid ${color.border}` }}
                >
                  <div className="incoterm-card-header">
                    <span className="incoterm-sigla" style={{ background: color.bg, color: color.text }}>{term.sigla}</span>
                    <div>
                      <h4>{index + 1}. {term.nome}</h4>
                      <span className="incoterm-tipo" style={{ color: color.text }}>Score de decisão: {score}</span>
                    </div>
                  </div>
                  <p>{reason}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 20 }}>
        <div className="gov-card-header">
          <h3>Comparador rapido</h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            <MiniSelect label="Incoterm A" value={scenario.compareA} onChange={value => updateScenario('compareA', value)}>
              {incoterms.map(term => <option key={term.sigla} value={term.sigla}>{term.sigla} - {term.nome}</option>)}
            </MiniSelect>
            <MiniSelect label="Incoterm B" value={scenario.compareB} onChange={value => updateScenario('compareB', value)}>
              {incoterms.map(term => <option key={term.sigla} value={term.sigla}>{term.sigla} - {term.nome}</option>)}
            </MiniSelect>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            {[compareA, compareB].map(term => (
              <div key={term.sigla} style={{ border: '1px solid #D9E3F0', borderRadius: 10, padding: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
                  <strong style={{ color: '#071D41' }}>{term.sigla} - {term.nome}</strong>
                  <span className="gov-badge" style={{ background: GROUP_COLORS[term.grupo].bg, color: GROUP_COLORS[term.grupo].text }}>
                    {isMaritimeOnly(term) ? 'Maritimo' : 'Todos modais'}
                  </span>
                </div>
                <TransferBar term={term} />
              </div>
            ))}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Responsabilidade</th>
                  <th>{compareA.sigla}</th>
                  <th>{compareB.sigla}</th>
                </tr>
              </thead>
              <tbody>
                {RESPONSIBILITIES.map(rule => (
                  <tr key={rule.key}>
                    <td>{rule.label}</td>
                    <td>{ownerForResponsibility(rule, compareA)}</td>
                    <td>{ownerForResponsibility(rule, compareB)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="gov-card" style={{ marginBottom: 20 }}>
        <div className="gov-card-body" style={{ padding: '12px 16px' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { key: 'ALL', label: 'Todos (11)' },
              { key: 'E', label: 'Grupo E' },
              { key: 'F', label: 'Grupo F' },
              { key: 'C', label: 'Grupo C' },
              { key: 'D', label: 'Grupo D' },
              { key: 'MARITIMO', label: 'So maritimos' },
              { key: 'TODOS', label: 'Todos os modais' },
            ].map(item => (
              <button
                key={item.key}
                className={`gov-btn gov-btn-sm ${filter === item.key ? 'gov-btn-primary' : 'gov-btn-secondary'}`}
                onClick={() => setFilter(item.key)}
                type="button"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {['E', 'F', 'C', 'D'].map(grupo => {
        const items = filtered.filter(item => item.grupo === grupo);
        if (items.length === 0) return null;
        const color = GROUP_COLORS[grupo];

        return (
          <div key={grupo} style={{ marginBottom: 24 }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 6,
              marginBottom: 12,
              background: color.bg,
              border: `1px solid ${color.border}`,
              color: color.text,
              fontSize: 13,
              fontWeight: 700,
            }}>
              {color.label}
            </div>
            <div className="incoterm-grid">
              {items.map(term => (
                <button
                  key={term.sigla}
                  type="button"
                  className="incoterm-card"
                  onClick={() => setSelected(term)}
                  style={{ borderLeft: `4px solid ${color.border}`, cursor: 'pointer', textAlign: 'left' }}
                >
                  <div className="incoterm-card-header">
                    <span className="incoterm-sigla" style={{ background: color.bg, color: color.text }}>{term.sigla}</span>
                    <div>
                      <h4>{term.nome}</h4>
                      <span className="incoterm-tipo" style={{ color: color.text }}>
                        {isMaritimeOnly(term) ? 'Maritimo/fluvial' : 'Todos os modais'}
                      </span>
                    </div>
                  </div>
                  <p>{term.desc}</p>
                  <div className="incoterm-resp">
                    <strong>Vendedor:</strong>
                    {term.vendedorResp}
                  </div>
                  <div className="incoterm-resp">
                    <strong>Comprador:</strong>
                    {term.compradorResp}
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {selected && (
        <div className="gov-modal-overlay" onClick={() => setSelected(null)}>
          <div className="gov-modal" onClick={event => event.stopPropagation()} style={{ maxWidth: 760 }}>
            <div className="gov-modal-header">
              <h3>{selected.sigla} - {selected.nome}</h3>
              <button className="gov-modal-close" onClick={() => setSelected(null)} type="button">x</button>
            </div>
            <div className="gov-modal-body">
              <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'flex-start' }}>
                <span className="incoterm-sigla" style={{ fontSize: 28, padding: '10px 18px', background: GROUP_COLORS[selected.grupo].bg, color: GROUP_COLORS[selected.grupo].text }}>
                  {selected.sigla}
                </span>
                <div>
                  <h4 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>{selected.nome}</h4>
                  <div style={{ fontSize: 13, color: '#666' }}>
                    {isMaritimeOnly(selected) ? 'Exclusivo para transporte maritimo/fluvial' : 'Aplicavel a todos os modais de transporte'}
                  </div>
                  <span className="gov-badge" style={{ background: GROUP_COLORS[selected.grupo].bg, color: GROUP_COLORS[selected.grupo].text, marginTop: 4 }}>
                    {GROUP_COLORS[selected.grupo].label}
                  </span>
                </div>
              </div>

              <div style={{ fontSize: 14, lineHeight: 1.7, color: '#333', marginBottom: 18 }}>
                {selected.desc}
              </div>

              <div style={{ marginBottom: 18 }}>
                <h4 style={{ fontSize: 13, color: '#071D41', marginBottom: 10 }}>Regua de transferencia</h4>
                <TransferBar term={selected} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div style={{ background: '#E6F4EA', padding: 16, borderRadius: 8 }}>
                  <div style={{ fontWeight: 700, color: '#0A4A14', marginBottom: 6, fontSize: 13 }}>Responsabilidades do vendedor</div>
                  <div style={{ fontSize: 13, color: '#333' }}>{selected.vendedorResp}</div>
                </div>

                <div style={{ background: '#E0EDFF', padding: 16, borderRadius: 8 }}>
                  <div style={{ fontWeight: 700, color: '#1A3968', marginBottom: 6, fontSize: 13 }}>Responsabilidades do comprador</div>
                  <div style={{ fontSize: 13, color: '#333' }}>{selected.compradorResp}</div>
                </div>
              </div>

              <div style={{ marginTop: 16, padding: 14, borderRadius: 8, background: '#FFF8E1', color: '#5C4600', fontSize: 12, display: 'flex', gap: 8 }}>
                <CheckCircle2 size={18} />
                <span>Confirme sempre local nomeado, contrato de transporte, seguro e capacidade fiscal antes de aplicar o termo em uma operação real.</span>
              </div>
            </div>
            <div className="gov-modal-footer">
              <button className="gov-btn gov-btn-secondary" onClick={() => setSelected(null)} type="button">Fechar</button>
              <button className="gov-btn gov-btn-primary" onClick={() => {
                updateScenario('compareA', selected.sigla);
                setSelected(null);
              }} type="button">
                Comparar este termo <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
