import {
  COMEX_SCENARIOS,
  getScenarioByDifficulty,
  getScenarioById,
  getScenariosByDifficulty,
} from './scenarios/comexScenarios';
import { calculateScenarioScorecard } from './scoring/scoreScenario';
import { applyScenarioAction, getAvailableScenarioActions } from './rules/scenarioActions';
import { SCENARIO_PLAYBOOKS, getScenarioPlaybooks } from './playbooks/scenarioPlaybooks';
import {
  SCENARIO_CAMPAIGNS,
  buildCampaignLaunch,
  getCampaignProgressSummary,
  getScenarioCampaignById,
  getScenarioCampaigns,
  markCampaignScenarioCompleted,
} from './campaigns/scenarioCampaigns';

export {
  COMEX_SCENARIOS,
  SCENARIO_CAMPAIGNS,
  SCENARIO_PLAYBOOKS,
  applyScenarioAction,
  buildCampaignLaunch,
  calculateScenarioScorecard,
  getAvailableScenarioActions,
  getCampaignProgressSummary,
  getScenarioCampaignById,
  getScenarioCampaigns,
  getScenarioPlaybooks,
  getScenarioById,
  getScenariosByDifficulty,
  markCampaignScenarioCompleted,
};

export function createDeterministicScenario(scenarioRef, index = 0) {
  const scenario = getScenarioById(scenarioRef) || getScenarioByDifficulty(scenarioRef, index);
  return {
    ...scenario,
    origem: 'offline-deterministico',
    scorecard: calculateScenarioScorecard(scenario),
  };
}
