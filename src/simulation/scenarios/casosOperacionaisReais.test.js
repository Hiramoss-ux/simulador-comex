import { describe, it, expect } from 'vitest';
import { CASOS_OPERACIONAIS_REAIS } from './casosOperacionaisReais';
import { COMEX_SCENARIOS, getScenarioById } from './comexScenarios';

describe('casosOperacionaisReais', () => {
  it('deve conter 4 cenários reais baseados nas operações da Importador BR', () => {
    expect(CASOS_OPERACIONAIS_REAIS.length).toBe(4);
  });

  it('deve validar o cenário de reexportação 6129 com triangulação Uzbequistão-Brasil-Guatemala', () => {
    const cenario = getScenarioById('cenario-real-reexportacao-6129');
    expect(cenario).not.toBeNull();
    expect(cenario.origemReal).toContain('CR-02/2026');
    expect(cenario.mercadoria.ncm).toBe('08062000');
    expect(cenario.mercadoria.lotes.length).toBe(2);
    expect(cenario.etapas.length).toBeGreaterThanOrEqual(4);
  });

  it('deve validar o cenário de importação de tâmaras com exigência VIGIAGRO', () => {
    const cenario = getScenarioById('cenario-real-vigiagro-tamaras');
    expect(cenario).not.toBeNull();
    expect(cenario.mercadoria.ncm).toBe('08041000');
    expect(cenario.problemas_possiveis).toContain('Atraso na liberação da licença LPCO gerando demurrage de contêiner no Porto de Santos.');
  });

  it('deve integrar os cenários da Importador BR na lista global COMEX_SCENARIOS', () => {
    const reexportacao = COMEX_SCENARIOS.find(s => s.id === 'cenario-real-reexportacao-6129');
    const cambioLote = COMEX_SCENARIOS.find(s => s.id === 'cenario-real-cambio-lote');
    expect(reexportacao).toBeDefined();
    expect(cambioLote).toBeDefined();
  });
});
