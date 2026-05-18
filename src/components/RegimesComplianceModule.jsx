import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Award, CheckCircle2, FileText, Landmark, Save, ShieldAlert } from 'lucide-react';

const REGIME_TEMPLATES = [
  {
    id: 'DRAWBACK',
    nome: 'Drawback',
    tipo: 'Incentivo à exportação',
    aplicacao: 'Suspensao ou isencao de tributos em insumos usados em produto exportado.',
    prazo: 365,
    requisitos: [
      'Vincular insumos importados ou nacionais ao compromisso de exportação.',
      'Controlar saldo, prazo e comprovação das exportações.',
      'Manter rastreabilidade entre compra, produção e exportação.',
    ],
    riscos: [
      'Não comprovar exportação no prazo.',
      'Divergência entre insumo autorizado e produto exportado.',
      'Perda do benefício com cobrança de tributos e encargos.',
    ],
    scoreBase: 78,
  },
  {
    id: 'RECOF_SPED',
    nome: 'RECOF / RECOF-SPED',
    tipo: 'Regime industrial especial',
    aplicacao: 'Suspende tributos em importações ou compras internas para industrialização e posterior exportação ou venda local.',
    prazo: 365,
    requisitos: [
      'Escrituração digital consistente e controles de estoque robustos.',
      'Processo produtivo rastreável por item, lote e destino.',
      'Regularidade fiscal e aduaneira da empresa beneficiária.',
    ],
    riscos: [
      'Controle de estoque insuficiente.',
      'Destinacao local sem recolhimento correto.',
      'Divergências entre SPED, notas fiscais e declarações aduaneiras.',
    ],
    scoreBase: 68,
  },
  {
    id: 'ADMISSAO_TEMPORARIA',
    nome: 'Admissao Temporaria',
    tipo: 'Entrada temporaria',
    aplicacao: 'Permite entrada de bens por prazo determinado, com suspensao total ou parcial de tributos.',
    prazo: 180,
    requisitos: [
      'Comprovar finalidade temporaria do bem.',
      'Definir prazo de permanência e plano de reexportação.',
      'Controlar garantias, termo de responsabilidade e baixa do regime.',
    ],
    riscos: [
      'Não reexportar ou nacionalizar no prazo.',
      'Uso do bem fora da finalidade declarada.',
      'Garantia insuficiente para cobertura tributaria.',
    ],
    scoreBase: 72,
  },
  {
    id: 'ENTREPOSTO_ADUANEIRO',
    nome: 'Entreposto Aduaneiro',
    tipo: 'Armazenagem sob controle aduaneiro',
    aplicacao: 'Armazena mercadoria estrangeira com suspensão tributária até nacionalização, reexportação ou outro destino.',
    prazo: 365,
    requisitos: [
      'Operador/recinto habilitado e controles de inventario.',
      'Mercadoria identificavel e segregada sob controle aduaneiro.',
      'Destino definido antes do vencimento do regime.',
    ],
    riscos: [
      'Vencimento de prazo sem destinacao.',
      'Divergência física em inventário.',
      'Custos de armazenagem consumirem o ganho financeiro.',
    ],
    scoreBase: 70,
  },
  {
    id: 'OEA',
    nome: 'OEA',
    tipo: 'Compliance e facilidades',
    aplicacao: 'Programa de Operador Econômico Autorizado com foco em conformidade, segurança e facilidades aduaneiras.',
    prazo: 0,
    requisitos: [
      'Histórico de conformidade aduaneira e fiscal.',
      'Gestão de riscos, controles internos e segurança da cadeia logística.',
      'Procedimentos documentados e evidências auditáveis.',
    ],
    riscos: [
      'Processos sem evidências formais.',
      'Baixa maturidade de controles internos.',
      'Dependência de pessoas-chave sem procedimento documentado.',
    ],
    scoreBase: 64,
  },
  {
    id: 'RADAR',
    nome: 'RADAR / Habilitacao Siscomex',
    tipo: 'Habilitacao operacional',
    aplicacao: 'Capacidade de operar no comércio exterior conforme modalidade, capacidade financeira e perfil de risco.',
    prazo: 0,
    requisitos: [
      'Empresa ativa, regular e com capacidade operacional compatível.',
      'Documentação societária, fiscal e financeira coerente.',
      'Monitorar limites e modalidade de habilitação.',
    ],
    riscos: [
      'Limite financeiro incompatibil com o volume planejado.',
      'Inconsistencia cadastral ou societaria.',
      'Operação acima da capacidade declarada.',
    ],
    scoreBase: 74,
  },
];

const STATUS_OPTIONS = ['RASCUNHO', 'ELEGIVEL', 'PENDENTE', 'NAO_RECOMENDADO', 'APROVADO_SIMULADO'];

function onlyDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function formatMoney(value) {
  return Number(value || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getTemplate(id) {
  return REGIME_TEMPLATES.find(item => item.id === id) || REGIME_TEMPLATES[0];
}

function getFirstItem(activeOperation) {
  const docs = activeOperation?.documentos || {};
  const sources = [
    docs.duimp?.itens,
    docs.due?.itens,
    docs.purchaseOrder?.items,
    docs.proforma?.items,
    docs.invoice?.items,
    docs.notaFiscal?.itens,
  ];
  const source = sources.find(items => Array.isArray(items) && items.length > 0);
  return source?.[0] || {};
}

function getBaseValue(activeOperation) {
  const docs = activeOperation?.documentos || {};
  const financeiro = activeOperation?.financeiro || {};
  const firstItem = getFirstItem(activeOperation);
  return Number(
    financeiro.valorCIF
    || financeiro.valorFOB
    || docs.duimp?.valorCIF
    || docs.due?.valorFOB
    || docs.proforma?.valorTotal
    || docs.purchaseOrder?.valorTotal
    || firstItem.valorVMLE
    || firstItem.valorFOB
    || firstItem.valorTotal
    || firstItem.total
    || 0,
  );
}

function buildInitialForm(activeOperation) {
  const firstItem = getFirstItem(activeOperation);
  const baseValue = getBaseValue(activeOperation);
  const template = getTemplate(activeOperation?.tipo === 'EXPORTACAO' ? 'DRAWBACK' : 'RADAR');

  return {
    regimeId: template.id,
    status: 'RASCUNHO',
    dataAnalise: new Date().toISOString().slice(0, 10),
    beneficiario: activeOperation?.empresaBR?.razaoSocial || '',
    operacaoReferencia: activeOperation?.id || '',
    ncm: firstItem.ncm || activeOperation?.documentos?.duimp?.ncm || activeOperation?.documentos?.due?.ncm || '',
    mercadoria: firstItem.descricao || firstItem.desc || activeOperation?.documentos?.duimp?.descMerc || '',
    valorBase: baseValue || '',
    percentualExportacao: activeOperation?.tipo === 'EXPORTACAO' ? 80 : 30,
    prazoDias: template.prazo,
    justificativa: template.aplicacao,
    controles: template.requisitos.join('\n'),
    riscos: template.riscos.join('\n'),
    observacoes: 'Análise operacional para estudo de regime, riscos e controles. Em operações reais, validar com responsável técnico e canais oficiais.',
  };
}

function calculateSimulation(formData, activeOperation) {
  const template = getTemplate(formData.regimeId);
  const valorBase = Number(formData.valorBase || 0);
  const percentualExportacao = Number(formData.percentualExportacao || 0);
  const ncmDigits = onlyDigits(formData.ncm);
  const hasCompany = Boolean(formData.beneficiario);
  const hasNcm = ncmDigits.length >= 6;
  const hasValue = valorBase > 0;
  const isExport = activeOperation?.tipo === 'EXPORTACAO';

  const tributosSuspensos = valorBase * 0.28;
  const ganhoFinanceiro = tributosSuspensos * 0.65;
  const complianceBonus = hasCompany ? 8 : -8;
  const ncmBonus = hasNcm ? 6 : -10;
  const valueBonus = hasValue ? 6 : -12;
  const exportBonus = template.id === 'DRAWBACK' && isExport ? 10 : 0;
  const lowExportPenalty = ['DRAWBACK', 'RECOF_SPED'].includes(template.id) && percentualExportacao < 50 ? -18 : 0;
  const rawScore = template.scoreBase + complianceBonus + ncmBonus + valueBonus + exportBonus + lowExportPenalty;
  const score = Math.max(0, Math.min(100, rawScore));

  let status = 'PENDENTE';
  if (score >= 75) status = 'ELEGIVEL';
  if (score < 50) status = 'NAO_RECOMENDADO';

  return {
    score,
    status,
    tributosSuspensos,
    ganhoFinanceiro,
    recomendacao: score >= 75
      ? 'Candidato forte para aprofundar com consultoria/regra oficial.'
      : score >= 50
        ? 'Candidato moderado: completar dados e controles antes de solicitar.'
        : 'Não recomendado no estado atual: alto risco ou dados insuficientes.',
  };
}

function getStatusBadge(status) {
  if (status === 'ELEGIVEL' || status === 'APROVADO_SIMULADO') return 'gov-badge-success';
  if (status === 'NAO_RECOMENDADO') return 'gov-badge-danger';
  if (status === 'PENDENTE') return 'gov-badge-warning';
  return 'gov-badge-neutral';
}

export default function RegimesComplianceModule({
  activeOperation,
  saveDocument,
  addOperationEvent,
}) {
  const [selectedRegime, setSelectedRegime] = useState(() => buildInitialForm(activeOperation).regimeId);
  const [formData, setFormData] = useState(() => buildInitialForm(activeOperation));
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    const initial = buildInitialForm(activeOperation);
    setSelectedRegime(initial.regimeId);
    setFormData(initial);
    setSavedMessage('');
  }, [activeOperation?.id]);

  const template = getTemplate(selectedRegime);
  const history = Array.isArray(activeOperation?.documentos?.regimesCompliance)
    ? activeOperation.documentos.regimesCompliance
    : [];
  const simulation = useMemo(() => calculateSimulation(formData, activeOperation), [formData, activeOperation]);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setSavedMessage('');
  };

  const selectRegime = (regimeId) => {
    const nextTemplate = getTemplate(regimeId);
    setSelectedRegime(regimeId);
    setFormData(prev => ({
      ...prev,
      regimeId,
      prazoDias: nextTemplate.prazo,
      justificativa: nextTemplate.aplicacao,
      controles: nextTemplate.requisitos.join('\n'),
      riscos: nextTemplate.riscos.join('\n'),
      status: 'RASCUNHO',
    }));
    setSavedMessage('');
  };

  const saveAnalysis = () => {
    const payload = {
      ...formData,
      regimeNome: template.nome,
      status: simulation.status,
      score: simulation.score,
      tributosSuspensos: simulation.tributosSuspensos,
      ganhoFinanceiro: simulation.ganhoFinanceiro,
      recomendacao: simulation.recomendacao,
      operationId: activeOperation?.id || null,
      createdAt: new Date().toISOString(),
    };

    saveDocument?.('regimesCompliance', payload, { append: true });
    addOperationEvent?.({
      tipo: 'REGIME',
      descricao: `Análise ${template.nome} salva com status ${simulation.status} e score ${simulation.score}.`,
    });
    setFormData(payload);
    setSavedMessage(`Análise ${template.nome} salva na operação ativa.`);
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Regimes Aduaneiros e Compliance</h2>
          <p style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
            Simule enquadramento, riscos e controles para regimes especiais, OEA e RADAR.
          </p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong> ({activeOperation.tipo})
            </div>
          )}
        </div>
        <button className="gov-btn gov-btn-success gov-btn-lg" onClick={saveAnalysis}>
          <Save size={16} /> Salvar análise
        </button>
      </div>

      {savedMessage && (
        <div className="gov-alert gov-alert-success">
          <CheckCircle2 size={16} />
          <span>{savedMessage}</span>
        </div>
      )}

      <div className="gov-alert gov-alert-warning">
        <AlertTriangle size={16} />
        <span>
          Use este módulo para preparar enquadramento, riscos e controles. Em operações reais,
          valide normas vigentes, habilitações oficiais e análise fiscal/aduaneira especializada.
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 16 }}>
        {REGIME_TEMPLATES.map(regime => (
          <button
            key={regime.id}
            type="button"
            className="gov-card"
            onClick={() => selectRegime(regime.id)}
            style={{
              padding: 16,
              textAlign: 'left',
              cursor: 'pointer',
              borderColor: selectedRegime === regime.id ? '#1351B4' : undefined,
              boxShadow: selectedRegime === regime.id ? '0 0 0 3px rgba(19,81,180,0.12)' : undefined,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
              <strong style={{ color: '#071D41' }}>{regime.nome}</strong>
              {selectedRegime === regime.id && <CheckCircle2 size={16} color="#168821" />}
            </div>
            <span className="gov-badge gov-badge-info">{regime.tipo}</span>
            <p style={{ marginTop: 10, fontSize: 12, color: '#555', lineHeight: 1.45 }}>{regime.aplicacao}</p>
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(280px, 1fr)', gap: 16, alignItems: 'start' }}>
        <div>
          <div className="gov-card" style={{ marginBottom: 16 }}>
            <div className="gov-card-header">
              <h3>Dados de enquadramento</h3>
              <span className={`gov-badge ${getStatusBadge(simulation.status)}`}>{simulation.status}</span>
            </div>
            <div className="gov-card-body">
              <div className="gov-form-row cols-3">
                <div className="gov-field">
                  <label className="gov-label">Beneficiario</label>
                  <input className="gov-input" value={formData.beneficiario} onChange={e => updateField('beneficiario', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Operação referência</label>
                  <input className="gov-input" value={formData.operacaoReferencia} onChange={e => updateField('operacaoReferencia', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Data da análise</label>
                  <input type="date" className="gov-input" value={formData.dataAnalise} onChange={e => updateField('dataAnalise', e.target.value)} />
                </div>
              </div>

              <div className="gov-form-row cols-4" style={{ marginTop: 12 }}>
                <div className="gov-field">
                  <label className="gov-label">NCM principal</label>
                  <input className="gov-input" value={formData.ncm} onChange={e => updateField('ncm', e.target.value)} placeholder="Ex: 84713019" />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Valor base</label>
                  <input type="number" className="gov-input" value={formData.valorBase} onChange={e => updateField('valorBase', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">% destinado à exportação</label>
                  <input type="number" className="gov-input" value={formData.percentualExportacao} onChange={e => updateField('percentualExportacao', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Prazo dias</label>
                  <input type="number" className="gov-input" value={formData.prazoDias} onChange={e => updateField('prazoDias', e.target.value)} />
                </div>
              </div>

              <div className="gov-field">
                <label className="gov-label">Mercadoria / projeto</label>
                <input className="gov-input" value={formData.mercadoria} onChange={e => updateField('mercadoria', e.target.value)} />
              </div>
              <div className="gov-field">
                <label className="gov-label">Justificativa de uso</label>
                <textarea className="gov-input" rows={3} value={formData.justificativa} onChange={e => updateField('justificativa', e.target.value)} />
              </div>
            </div>
          </div>

          <div className="gov-card" style={{ marginBottom: 16 }}>
            <div className="gov-card-header">
              <h3>Controles e riscos</h3>
              <span className="gov-badge gov-badge-neutral">{template.nome}</span>
            </div>
            <div className="gov-card-body">
              <div className="gov-form-row cols-2">
                <div className="gov-field">
                  <label className="gov-label">Controles necessarios</label>
                  <textarea className="gov-input" rows={7} value={formData.controles} onChange={e => updateField('controles', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Riscos de compliance</label>
                  <textarea className="gov-input" rows={7} value={formData.riscos} onChange={e => updateField('riscos', e.target.value)} />
                </div>
              </div>
              <div className="gov-field">
                <label className="gov-label">Observacoes</label>
                <textarea className="gov-input" rows={2} value={formData.observacoes} onChange={e => updateField('observacoes', e.target.value)} />
              </div>
            </div>
          </div>

          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Histórico salvo na operação</h3>
              <span className="gov-badge gov-badge-neutral">{history.length} análise(s)</span>
            </div>
            <div className="gov-card-body">
              {history.length === 0 ? (
                <div style={{ color: '#666', fontSize: 13 }}>Nenhuma análise salva ainda.</div>
              ) : (
                <table className="gov-table">
                  <thead>
                    <tr>
                      <th>Regime</th>
                      <th>Status</th>
                      <th>Score</th>
                      <th>Beneficio estimado</th>
                      <th>Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((item, index) => (
                      <tr key={`${item.createdAt}-${index}`}>
                        <td>{item.regimeNome || item.regimeId}</td>
                        <td><span className={`gov-badge ${getStatusBadge(item.status)}`}>{item.status}</span></td>
                        <td>{item.score ?? '-'}</td>
                        <td>R$ {formatMoney(item.ganhoFinanceiro)}</td>
                        <td>{item.createdAt ? new Date(item.createdAt).toLocaleDateString('pt-BR') : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 16 }}>
          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Simulação</h3>
              <ShieldAlert size={18} color="#1351B4" />
            </div>
            <div className="gov-card-body">
              <div style={{ textAlign: 'center', padding: '8px 0 18px' }}>
                <div style={{ fontSize: 44, lineHeight: 1, fontWeight: 900, color: simulation.score >= 75 ? '#168821' : simulation.score >= 50 ? '#B7791F' : '#E52207' }}>
                  {simulation.score}
                </div>
                <div style={{ fontSize: 12, color: '#555', marginTop: 4 }}>score de elegibilidade</div>
              </div>
              <div style={{ display: 'grid', gap: 10, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span>Tributos suspensos estimados</span>
                  <strong>R$ {formatMoney(simulation.tributosSuspensos)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span>Ganho financeiro estimado</span>
                  <strong>R$ {formatMoney(simulation.ganhoFinanceiro)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span>Status sugerido</span>
                  <span className={`gov-badge ${getStatusBadge(simulation.status)}`}>{simulation.status}</span>
                </div>
              </div>
              <div className="gov-alert gov-alert-info" style={{ marginTop: 16, marginBottom: 0 }}>
                <FileText size={16} />
                <span>{simulation.recomendacao}</span>
              </div>
            </div>
          </div>

          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Checklist rapido</h3>
              <Award size={18} color="#168821" />
            </div>
            <div className="gov-card-body">
              {[
                ['Empresa definida', Boolean(formData.beneficiario)],
                ['NCM informada', onlyDigits(formData.ncm).length >= 6],
                ['Valor base informado', Number(formData.valorBase || 0) > 0],
                ['Controles descritos', formData.controles.length > 20],
                ['Riscos mapeados', formData.riscos.length > 20],
              ].map(([label, done]) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: 13 }}>
                  {done ? <CheckCircle2 size={16} color="#168821" /> : <AlertTriangle size={16} color="#B7791F" />}
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Resumo operacional</h3>
              <Landmark size={18} color="#1351B4" />
            </div>
            <div className="gov-card-body" style={{ fontSize: 13, color: '#555', lineHeight: 1.55 }}>
              <p><strong>{template.nome}</strong></p>
              <p>{template.aplicacao}</p>
              <p style={{ marginTop: 10 }}>
                Prazo de referencia: {template.prazo ? `${template.prazo} dias` : 'depende da habilitacao ou certificacao'}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
