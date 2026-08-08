import { describe, expect, it } from 'vitest';
import { CASOS_REAIS, getCasoRealById, getCasosReaisPorTipo } from './casosReais';
import { COMEX_SCENARIOS, getScenarioById } from './comexScenarios';
import { calcularTributosImportacao } from '../../services/importTaxService';

describe('casos reais anonimizados', () => {
  it('entra na biblioteca de cenarios sem colidir com os ids existentes', () => {
    expect(CASOS_REAIS.length).toBeGreaterThanOrEqual(1);

    const ids = COMEX_SCENARIOS.map(cenario => cenario.id);
    expect(new Set(ids).size).toBe(ids.length);

    CASOS_REAIS.forEach((caso) => {
      expect(getScenarioById(caso.id)?.id).toBe(caso.id);
    });
  });

  it('mantem o formato operacional exigido pelo motor de cenarios', () => {
    CASOS_REAIS.forEach((caso) => {
      expect(caso.mercadoria.ncm).toMatch(/^\d{8}$/);
      expect(caso.etapas.length).toBeGreaterThanOrEqual(5);
      expect(caso.eventos.length).toBeGreaterThanOrEqual(2);
      expect(caso.problemas_possiveis.length).toBeGreaterThanOrEqual(2);
      expect(['importacao', 'exportacao']).toContain(caso.tipo);
      expect(caso.origemCaso).toBe('operacao-real-anonimizada');
    });
  });

  it('declara explicitamente que o caso e anonimizado', () => {
    // A varredura de identificadores reais vive em src/anonimizacao.test.js,
    // que cobre o projeto inteiro. Aqui basta garantir a marcacao de origem.
    CASOS_REAIS.forEach((caso) => {
      expect(caso.origemCaso).toBe('operacao-real-anonimizada');
      expect(caso.origemReal).toContain('anonimizados');
    });
  });

  it('preserva os tributos reais e bate com o motor de calculo', () => {
    const caso = getCasoRealById('caso-real-amendoa-canal-vermelho');
    expect(caso).toBeTruthy();

    const calculado = calcularTributosImportacao({
      valorAduaneiroBRL: caso.valoresReais.valorAduaneiroBRL,
      aliqII: caso.tributosReais.aliqII,
      aliqIPI: caso.tributosReais.aliqIPI,
      regimePisCofins: caso.tributosReais.regimePisCofins,
      taxaSiscomex: caso.tributosReais.taxaSiscomex,
      afrmm: caso.tributosReais.afrmm,
      icmsRate: 0,
    });

    expect(calculado.ii).toBeCloseTo(caso.tributosReais.ii, 2);
    expect(calculado.pis).toBeCloseTo(caso.tributosReais.pis, 2);
    expect(calculado.cofins).toBeCloseTo(caso.tributosReais.cofins, 2);
    expect(calculado.totalFederal).toBeCloseTo(caso.tributosReais.totalFederal, 2);
  });

  it('traz linha do tempo, licoes e quiz utilizaveis na trilha', () => {
    const caso = getCasoRealById('caso-real-amendoa-canal-vermelho');

    expect(caso.linhaDoTempo.length).toBeGreaterThanOrEqual(5);
    caso.linhaDoTempo.forEach((item) => {
      expect(item.data).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(item.marco).toBeTruthy();
    });

    expect(caso.licoes.length).toBeGreaterThanOrEqual(3);
    caso.perguntas.forEach((questao) => {
      expect(questao.alternativas.length).toBeGreaterThanOrEqual(3);
      expect(questao.alternativas[questao.correta]).toBeTruthy();
      expect(questao.explicacao).toBeTruthy();
    });
  });

  it('filtra casos reais por tipo de operacao', () => {
    expect(getCasosReaisPorTipo('importacao').length).toBeGreaterThanOrEqual(1);
    expect(getCasosReaisPorTipo('inexistente')).toHaveLength(0);
    expect(getCasoRealById('nao-existe')).toBeNull();
  });
});
