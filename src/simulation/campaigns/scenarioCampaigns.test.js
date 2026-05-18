import { describe, expect, it } from 'vitest';
import { getScenarioById } from '../scenarios/comexScenarios';
import {
  SCENARIO_CAMPAIGNS,
  buildCampaignLaunch,
  getScenarioCampaignById,
  getCampaignProgressSummary,
  getScenarioCampaigns,
  markCampaignScenarioCompleted,
} from './scenarioCampaigns';

describe('scenario campaigns', () => {
  it('keeps campaign scenario references valid and progressive', () => {
    expect(SCENARIO_CAMPAIGNS.length).toBeGreaterThanOrEqual(3);

    SCENARIO_CAMPAIGNS.forEach((campaign) => {
      expect(campaign.scenarioIds.length).toBeGreaterThanOrEqual(3);
      expect(campaign.objetivo.length).toBeGreaterThan(30);
      expect(campaign.evidencias.length).toBeGreaterThanOrEqual(3);
      campaign.scenarioIds.forEach((scenarioId) => {
        expect(getScenarioById(scenarioId), `${campaign.id} references ${scenarioId}`).toBeTruthy();
      });
    });
  });

  it('hydrates campaigns with full scenarios for UI use', () => {
    const campaigns = getScenarioCampaigns();
    const importCampaign = campaigns.find(campaign => campaign.id === 'primeira-importacao');

    expect(importCampaign.scenarios).toHaveLength(importCampaign.scenarioIds.length);
    expect(importCampaign.scenarios[0].titulo).toContain('tecidos');
  });

  it('builds a launch payload from the first campaign scenario', () => {
    const launch = buildCampaignLaunch('primeira-exportacao');

    expect(launch.firstScenarioId).toBe('exp-mel-argentina-basico');
    expect(launch.scenarioId).toBe('exp-mel-argentina-basico');
    expect(launch.metadata.titulo).toBe(getScenarioCampaignById('primeira-exportacao').titulo);
    expect(launch.metadata.etapaAtual).toBe(1);
    expect(launch.metadata.totalEtapas).toBe(3);
    expect(launch.metadata.percent).toBe(0);
  });

  it('returns null for unknown campaigns', () => {
    expect(buildCampaignLaunch('nao-existe')).toBeNull();
  });

  it('advances campaign launch according to persisted progress', () => {
    const progress = markCampaignScenarioCompleted(
      'primeira-importacao',
      'imp-tecidos-peru-basico',
      {},
      '2026-05-14T10:00:00.000Z',
    );
    const summary = getCampaignProgressSummary('primeira-importacao', progress);
    const launch = buildCampaignLaunch('primeira-importacao', progress);

    expect(summary.completedCount).toBe(1);
    expect(summary.percent).toBe(33);
    expect(summary.nextScenario.id).toBe('imp-maquina-alemanha-intermediario');
    expect(launch.scenarioId).toBe('imp-maquina-alemanha-intermediario');
    expect(launch.metadata.etapaAtual).toBe(2);
    expect(launch.metadata.completedCount).toBe(1);
  });

  it('marks a campaign as completed after every scenario is done', () => {
    const campaign = getScenarioCampaignById('crises-documentais');
    const progress = campaign.scenarioIds.reduce((current, scenarioId) => (
      markCampaignScenarioCompleted(campaign.id, scenarioId, current, '2026-05-14T10:00:00.000Z')
    ), {});
    const summary = getCampaignProgressSummary(campaign.id, progress);
    const launch = buildCampaignLaunch(campaign.id, progress);

    expect(summary.concluida).toBe(true);
    expect(summary.percent).toBe(100);
    expect(summary.nextScenario).toBeNull();
    expect(launch.scenarioId).toBeNull();
    expect(launch.metadata.concluida).toBe(true);
  });
});
