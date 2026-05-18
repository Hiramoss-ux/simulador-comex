import { createScenarioEvent } from '../events/scenarioEvents';
import { calculateScenarioScorecard } from '../scoring/scoreScenario';

const ACTIONS = [
  {
    id: 'validar-ncm-tratamento',
    label: 'Validar NCM e tratamento administrativo',
    tipo: 'boa-pratica',
    descricao: 'Confere NCM, descrição, órgão anuente, LI/LPCO e alertas de defesa comercial antes de avançar.',
    resultado: 'A operação ganha segurança fiscal e documental. O risco de exigência cai porque a classificação deixa de ser chute.',
    impacto: { compliance: 10, documentacao: 8, risco: -12, custo: 2 },
    appliesTo: () => true,
  },
  {
    id: 'simular-custo-total',
    label: 'Simular custo total e margem',
    tipo: 'boa-pratica',
    descricao: 'Calcula impostos, despesas locais, frete, seguro, câmbio e margem antes de aceitar preço fechado.',
    resultado: 'A decisão comercial fica mais sólida. A margem melhora porque custos invisíveis entram na conta.',
    impacto: { custo: 12, margem: 10, risco: -6, compliance: 4 },
    appliesTo: () => true,
  },
  {
    id: 'revisar-incoterm-seguro',
    label: 'Revisar Incoterm, seguro e responsabilidade',
    tipo: 'boa-pratica',
    descricao: 'Compara Incoterm, modal, seguro, ponto de transferência de risco e documentos logísticos esperados.',
    resultado: 'A logística fica mais previsível e o risco contratual diminui.',
    impacto: { prazo: 8, documentacao: 5, risco: -8, custo: 3 },
    appliesTo: () => true,
  },
  {
    id: 'montar-dossie-documental',
    label: 'Montar dossiê documental',
    tipo: 'boa-pratica',
    descricao: 'Organiza Proforma/Invoice, packing list, BL/AWB, certificados, licenças e conferência cruzada.',
    resultado: 'A consistência documental melhora e o risco de divergência entre documentos cai.',
    impacto: { documentacao: 14, compliance: 7, prazo: 4, risco: -9 },
    appliesTo: () => true,
  },
  {
    id: 'due-diligence-fornecedor',
    label: 'Fazer due diligence do parceiro',
    tipo: 'boa-pratica',
    descricao: 'Verifica fornecedor/comprador, histórico comercial, sanções, reputação e dados cadastrais.',
    resultado: 'O risco comercial diminui e a operação fica mais defensável para auditoria interna.',
    impacto: { compliance: 8, risco: -14, margem: 3 },
    appliesTo: scenario => scenario?.dificuldade !== 'basico' || scenario?.tipo === 'exportacao',
  },
  {
    id: 'revisar-carta-credito',
    label: 'Revisar carta de crédito antes do embarque',
    tipo: 'boa-pratica',
    descricao: 'Checa prazos, documentos exigidos, descrições, valores, tolerâncias e cláusulas incompatíveis.',
    resultado: 'A chance de discrepância bancária cai e o recebimento fica mais protegido.',
    impacto: { documentacao: 10, compliance: 6, risco: -10, margem: 5 },
    appliesTo: scenario => /cr[eé]dito|L\/C|carta/i.test(scenario?.condicoesComerciais?.formaPagamento || ''),
  },
  {
    id: 'responder-exigencia',
    label: 'Preparar resposta a exigência fiscal',
    tipo: 'correcao',
    descricao: 'Monta resposta técnica com documentos comprobatórios, narrativa objetiva e plano de correção.',
    resultado: 'A operação perde um pouco de prazo, mas melhora compliance e reduz risco de indeferimento.',
    impacto: { compliance: 10, documentacao: 8, prazo: -4, risco: -11 },
    appliesTo: scenario => scenario?.dificuldade === 'avancado' || (scenario?.problemas_possiveis || []).some(item => /exig/i.test(item)),
  },
  {
    id: 'ignorar-alertas',
    label: 'Ignorar alertas e seguir para embarque',
    tipo: 'risco',
    descricao: 'Avança sem validar NCM, documentos, tratamento administrativo, custo ou risco logístico.',
    resultado: 'A operação parece andar mais rápido, mas o risco explode e a rastreabilidade fica fraca.',
    impacto: { prazo: 5, risco: 18, compliance: -12, documentacao: -10, margem: -8 },
    appliesTo: () => true,
  },
];

function clamp(value) {
  return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
}

function applyImpact(indicadores = {}, impacto = {}) {
  const next = { ...indicadores };
  Object.entries(impacto).forEach(([key, delta]) => {
    next[key] = clamp((next[key] ?? 50) + delta);
  });
  return next;
}

export function getAvailableScenarioActions(scenario, history = []) {
  const used = new Set((history || []).map(item => item.actionId));
  return ACTIONS
    .filter(action => action.appliesTo(scenario))
    .map(action => ({
      ...action,
      applied: used.has(action.id),
    }));
}

export function applyScenarioAction(scenario, actionId, history = []) {
  const action = ACTIONS.find(item => item.id === actionId);
  if (!scenario || !action) {
    return { scenario, history, event: null };
  }

  if ((history || []).some(item => item.actionId === actionId)) {
    return { scenario, history, event: null };
  }

  const beforeScore = scenario.scorecard?.score ?? calculateScenarioScorecard(scenario).score;
  const nextIndicadores = applyImpact(scenario.indicadores, action.impacto);
  const nextScenario = {
    ...scenario,
    indicadores: nextIndicadores,
  };
  const nextScorecard = calculateScenarioScorecard(nextScenario);
  const event = createScenarioEvent({
    action,
    beforeScore,
    afterScore: nextScorecard.score,
  });

  return {
    scenario: {
      ...nextScenario,
      scorecard: nextScorecard,
      eventosSimulacao: [event, ...(scenario.eventosSimulacao || [])],
    },
    history: [event, ...(history || [])],
    event,
  };
}
