import { describe, expect, it } from 'vitest';
import { applyScenarioAction, createDeterministicScenario, getAvailableScenarioActions } from '../index';
import { COMEX_SCENARIOS, getScenarioById, getScenariosByDifficulty } from './comexScenarios';

const REQUIRED_FIELDS = [
  'id',
  'tipo',
  'dificuldade',
  'titulo',
  'descricao',
  'empresa_br',
  'empresa_estrangeira',
  'mercadoria',
  'condicoesComerciais',
  'logistica',
  'indicadores',
  'eventos',
  'problemas_possiveis',
  'etapas',
];

describe('COMEX offline scenarios', () => {
  it('keeps a varied deterministic library with unique ids', () => {
    expect(COMEX_SCENARIOS.length).toBeGreaterThanOrEqual(12);

    const ids = COMEX_SCENARIOS.map(scenario => scenario.id);
    expect(new Set(ids).size).toBe(ids.length);

    expect(getScenariosByDifficulty('basico').length).toBeGreaterThanOrEqual(4);
    expect(getScenariosByDifficulty('intermediario').length).toBeGreaterThanOrEqual(4);
    expect(getScenariosByDifficulty('avancado').length).toBeGreaterThanOrEqual(4);
  });

  it('keeps every scenario operationally complete', () => {
    COMEX_SCENARIOS.forEach((scenario) => {
      REQUIRED_FIELDS.forEach((field) => {
        expect(scenario[field], `${scenario.id} missing ${field}`).toBeTruthy();
      });

      expect(['importacao', 'exportacao']).toContain(scenario.tipo);
      expect(['basico', 'intermediario', 'avancado']).toContain(scenario.dificuldade);
      expect(scenario.mercadoria.ncm).toMatch(/^\d{8}$/);
      expect(scenario.etapas.length).toBeGreaterThanOrEqual(5);
      expect(scenario.eventos.length).toBeGreaterThanOrEqual(2);
      expect(scenario.problemas_possiveis.length).toBeGreaterThanOrEqual(2);
    });
  });

  it('creates a deterministic scenario by explicit id with scorecard', () => {
    const scenario = createDeterministicScenario('exp-cosmeticos-chile-intermediario');

    expect(scenario.id).toBe('exp-cosmeticos-chile-intermediario');
    expect(scenario.origem).toBe('offline-deterministico');
    expect(scenario.scorecard.score).toBeGreaterThan(0);
    expect(scenario.scorecard.indicadores).toHaveProperty('compliance');
  });

  it('applies deterministic actions only once and records the event history', () => {
    const scenario = createDeterministicScenario('imp-pneus-antidumping-avancado');
    const action = getAvailableScenarioActions(scenario).find(item => item.id === 'validar-ncm-tratamento');

    expect(action).toBeTruthy();

    const first = applyScenarioAction(scenario, action.id, []);
    expect(first.event).toBeTruthy();
    expect(first.history).toHaveLength(1);
    expect(first.scenario.scorecard.score).toBeGreaterThanOrEqual(scenario.scorecard.score);

    const duplicate = applyScenarioAction(first.scenario, action.id, first.history);
    expect(duplicate.event).toBeNull();
    expect(duplicate.history).toHaveLength(1);
  });

  it('finds scenarios by id and cycles by difficulty index', () => {
    expect(getScenarioById('imp-embalagens-paraguai-basico')?.titulo).toContain('Paraguai');

    const firstBasic = getScenariosByDifficulty('basico')[0];
    const secondBasic = getScenariosByDifficulty('basico')[1];

    expect(createDeterministicScenario('basico', 0).id).toBe(firstBasic.id);
    expect(createDeterministicScenario('basico', 1).id).toBe(secondBasic.id);
    expect(createDeterministicScenario('basico', 4).id).toBe(firstBasic.id);
  });
});
