import { getScenarioById } from '../scenarios/comexScenarios';

export const SCENARIO_CAMPAIGNS = [
  {
    id: 'primeira-importacao',
    titulo: 'Primeira importação do zero',
    tipo: 'importacao',
    nivel: 'progressivo',
    objetivo: 'Sair de uma compra simples e chegar a uma importação com anuência, risco técnico e DUIMP auditável.',
    scenarioIds: [
      'imp-tecidos-peru-basico',
      'imp-maquina-alemanha-intermediario',
      'imp-quimico-coreia-avancado',
    ],
    evidencias: ['Proforma/PO', 'memória de NCM', 'custo nacionalizado', 'LI/LPCO quando aplicável', 'DUIMP'],
    criterioSucesso: 'O aluno consegue justificar NCM, custo, documentos e decisão de registro antes do desembaraço.',
  },
  {
    id: 'primeira-exportacao',
    titulo: 'Primeira exportação operacional',
    tipo: 'exportacao',
    nivel: 'progressivo',
    objetivo: 'Treinar a jornada de venda externa, documentos fiscais, certificados, DU-E, logística e câmbio.',
    scenarioIds: [
      'exp-mel-argentina-basico',
      'exp-cosmeticos-chile-intermediario',
      'exp-carne-emirados-avancado',
    ],
    evidencias: ['Proforma', 'NF-e', 'certificado de origem/sanitário', 'DU-E', 'controle cambial'],
    criterioSucesso: 'A operação fecha com documentos coerentes, rota logística clara e recebimento controlado.',
  },
  {
    id: 'crises-documentais',
    titulo: 'Crises documentais e resposta profissional',
    tipo: 'mista',
    nivel: 'intermediario-avancado',
    objetivo: 'Aprender a reagir quando descrição, contrato, certificado, exigência ou banco criam bloqueios reais.',
    scenarioIds: [
      'imp-embalagens-paraguai-basico',
      'imp-equipamento-medico-eua-intermediario',
      'exp-autopecas-mexico-avancado',
    ],
    evidencias: ['quadro de divergências', 'resposta a exigência', 'revisão de L/C', 'dossiê jurídico', 'timeline operacional'],
    criterioSucesso: 'O aluno identifica o fato crítico, escolhe o módulo certo e salva evidência defensável.',
  },
];

export function getScenarioCampaigns() {
  return SCENARIO_CAMPAIGNS.map(campaign => ({
    ...campaign,
    scenarios: campaign.scenarioIds.map(getScenarioById).filter(Boolean),
  }));
}

export function getScenarioCampaignById(campaignId) {
  return getScenarioCampaigns().find(campaign => campaign.id === campaignId) || null;
}

function normalizeCompletedScenarioIds(campaign, completedScenarioIds = []) {
  const validIds = new Set(campaign.scenarioIds);
  return Array.from(new Set(Array.isArray(completedScenarioIds) ? completedScenarioIds : []))
    .filter(scenarioId => validIds.has(scenarioId));
}

export function getCampaignProgressSummary(campaignId, progressByCampaign = {}) {
  const campaign = getScenarioCampaignById(campaignId);
  if (!campaign) return null;

  const saved = progressByCampaign?.[campaignId] || {};
  const completedScenarioIds = normalizeCompletedScenarioIds(campaign, saved.completedScenarioIds);
  const completedCount = completedScenarioIds.length;
  const totalEtapas = campaign.scenarios.length;
  const concluida = completedCount >= totalEtapas;
  const nextScenario = concluida ? null : campaign.scenarios[completedCount];

  return {
    campaignId,
    completedScenarioIds,
    completedCount,
    totalEtapas,
    etapaAtual: concluida ? totalEtapas : completedCount + 1,
    percent: totalEtapas > 0 ? Math.round((completedCount / totalEtapas) * 100) : 0,
    concluida,
    nextScenario,
    updatedAt: saved.updatedAt || null,
  };
}

export function markCampaignScenarioCompleted(campaignId, scenarioId, progressByCampaign = {}, completedAt = new Date().toISOString()) {
  const campaign = getScenarioCampaignById(campaignId);
  if (!campaign || !campaign.scenarioIds.includes(scenarioId)) return progressByCampaign || {};

  const current = getCampaignProgressSummary(campaignId, progressByCampaign);
  const completedScenarioIds = normalizeCompletedScenarioIds(campaign, [
    ...(current?.completedScenarioIds || []),
    scenarioId,
  ]);

  return {
    ...(progressByCampaign || {}),
    [campaignId]: {
      completedScenarioIds,
      updatedAt: completedAt,
    },
  };
}

export function buildCampaignLaunch(campaignId, progressByCampaign = {}) {
  const campaign = getScenarioCampaignById(campaignId);
  if (!campaign) return null;

  const progress = getCampaignProgressSummary(campaignId, progressByCampaign);
  const nextScenario = progress?.nextScenario || null;
  if (!progress || !nextScenario) {
    return {
      campaign,
      firstScenarioId: null,
      scenarioId: null,
      metadata: {
        id: campaign.id,
        titulo: campaign.titulo,
        etapaAtual: progress?.totalEtapas || campaign.scenarios.length,
        totalEtapas: progress?.totalEtapas || campaign.scenarios.length,
        completedCount: progress?.completedCount || campaign.scenarios.length,
        percent: 100,
        concluida: true,
        criterioSucesso: campaign.criterioSucesso,
      },
    };
  }

  return {
    campaign,
    firstScenarioId: nextScenario.id,
    scenarioId: nextScenario.id,
    metadata: {
      id: campaign.id,
      titulo: campaign.titulo,
      etapaAtual: progress.etapaAtual,
      totalEtapas: progress.totalEtapas,
      completedCount: progress.completedCount,
      percent: progress.percent,
      concluida: false,
      criterioSucesso: campaign.criterioSucesso,
    },
  };
}
