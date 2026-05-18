import { describe, expect, it } from 'vitest';
import { createDeterministicScenario } from '../index';
import { SCENARIO_PLAYBOOKS, getScenarioPlaybooks } from './scenarioPlaybooks';

describe('scenario playbooks', () => {
  it('keeps every playbook actionable for a student', () => {
    expect(SCENARIO_PLAYBOOKS.length).toBeGreaterThanOrEqual(7);

    SCENARIO_PLAYBOOKS.forEach((playbook) => {
      expect(playbook.id).toBeTruthy();
      expect(playbook.titulo).toBeTruthy();
      expect(playbook.modulo).toBeTruthy();
      expect(playbook.objetivo).toBeTruthy();
      expect(playbook.gatilhos.length).toBeGreaterThanOrEqual(2);
      expect(playbook.passos.length).toBeGreaterThanOrEqual(4);
      expect(playbook.evidencias.length).toBeGreaterThanOrEqual(3);
      expect(playbook.criterioSucesso).toBeTruthy();
    });
  });

  it('recommends antidumping, credit and fiscal playbooks for the tire scenario', () => {
    const scenario = createDeterministicScenario('imp-pneus-antidumping-avancado');
    const ids = getScenarioPlaybooks(scenario).map(playbook => playbook.id);

    expect(ids).toContain('antidumping-defesa-comercial');
    expect(ids).toContain('carta-credito-discrepancia');
    expect(ids).toContain('resposta-exigencia-fiscal');
  });

  it('recommends contract and logistics playbooks for the auto parts dispute', () => {
    const scenario = createDeterministicScenario('exp-autopecas-mexico-avancado');
    const ids = getScenarioPlaybooks(scenario).map(playbook => playbook.id);

    expect(ids).toContain('disputa-contratual');
    expect(ids).toContain('atraso-logistico');
    expect(ids).toContain('carta-credito-discrepancia');
  });

  it('returns no playbooks for an empty scenario', () => {
    expect(getScenarioPlaybooks(null)).toEqual([]);
  });
});
