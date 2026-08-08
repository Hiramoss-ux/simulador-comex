import { describe, expect, it } from 'vitest';
import {
  REGIMES_PIS_COFINS,
  calcularTributosImportacao,
  getRegimePisCofins,
  sugerirRegimePisCofins,
} from './importTaxService';

/**
 * Teste de ouro: numeros conferidos contra o extrato de uma DUIMP real
 * desembaracada (importacao de amendoa sem casca, NCM 0802.12.00, capitulo 8
 * da TIPI, canal vermelho com anuencia do MAPA).
 *
 * O extrato serve como gabarito porque foi validado pela Receita Federal:
 * se o motor do simulador divergir dele, o simulador e que esta errado.
 */
const DUIMP_REAL_AMENDOA = {
  valorAduaneiroBRL: 672488.51,
  aliqII: 9,
  aliqIPI: 0,
  regimePisCofins: 'reducao-hortifruti',
  taxaSiscomex: 154.23,
  afrmm: 1451.37,
  esperado: {
    ii: 60523.97,
    ipi: 0,
    pis: 1412.23,
    cofins: 6489.51,
    totalFederal: 68579.94,
  },
};

describe('importTaxService', () => {
  it('reproduz os tributos federais de uma DUIMP real desembaracada', () => {
    const resultado = calcularTributosImportacao({
      valorAduaneiroBRL: DUIMP_REAL_AMENDOA.valorAduaneiroBRL,
      aliqII: DUIMP_REAL_AMENDOA.aliqII,
      aliqIPI: DUIMP_REAL_AMENDOA.aliqIPI,
      regimePisCofins: DUIMP_REAL_AMENDOA.regimePisCofins,
      taxaSiscomex: DUIMP_REAL_AMENDOA.taxaSiscomex,
      afrmm: DUIMP_REAL_AMENDOA.afrmm,
      icmsRate: 0,
    });

    expect(resultado.ii).toBeCloseTo(DUIMP_REAL_AMENDOA.esperado.ii, 2);
    expect(resultado.ipi).toBeCloseTo(DUIMP_REAL_AMENDOA.esperado.ipi, 2);
    expect(resultado.pis).toBeCloseTo(DUIMP_REAL_AMENDOA.esperado.pis, 2);
    expect(resultado.cofins).toBeCloseTo(DUIMP_REAL_AMENDOA.esperado.cofins, 2);
    expect(resultado.totalFederal).toBeCloseTo(DUIMP_REAL_AMENDOA.esperado.totalFederal, 2);
  });

  it('mantem o AFRMM fora dos tributos e dentro do custo total', () => {
    const resultado = calcularTributosImportacao({
      valorAduaneiroBRL: DUIMP_REAL_AMENDOA.valorAduaneiroBRL,
      aliqII: 9,
      regimePisCofins: 'reducao-hortifruti',
      afrmm: DUIMP_REAL_AMENDOA.afrmm,
      icmsRate: 0,
    });

    expect(resultado.afrmm).toBeCloseTo(1451.37, 2);
    expect(resultado.totalTributos).toBeCloseTo(resultado.totalFederal, 2);
    expect(resultado.custoTotal).toBeCloseTo(
      resultado.valorAduaneiroBRL + resultado.totalTributos + resultado.afrmm,
      2,
    );
  });

  it('cobra PIS/COFINS cheios quando o regime e integral', () => {
    const integral = calcularTributosImportacao({
      valorAduaneiroBRL: 672488.51,
      aliqII: 9,
      regimePisCofins: 'integral',
      icmsRate: 0,
    });

    expect(integral.pis).toBeCloseTo(14122.26, 2);
    expect(integral.cofins).toBeCloseTo(64895.14, 2);
    expect(integral.pis).toBeGreaterThan(DUIMP_REAL_AMENDOA.esperado.pis * 9);
  });

  it('sugere reducao para capitulos 7 e 8 e integral para os demais', () => {
    expect(sugerirRegimePisCofins('08021200')).toBe('reducao-hortifruti');
    expect(sugerirRegimePisCofins('0704.90.00')).toBe('reducao-hortifruti');
    expect(sugerirRegimePisCofins('84571000')).toBe('integral');
    expect(sugerirRegimePisCofins('')).toBe('integral');
  });

  it('calcula ICMS por dentro e devolve a base usada', () => {
    const resultado = calcularTributosImportacao({
      valorAduaneiroBRL: 100000,
      aliqII: 10,
      regimePisCofins: 'integral',
      icmsRate: 17,
      taxaSiscomex: 0,
    });

    const somaAntesICMS = resultado.valorAduaneiroBRL + resultado.ii + resultado.ipi + resultado.pis + resultado.cofins;
    expect(resultado.baseICMS).toBeCloseTo(somaAntesICMS / (1 - 0.17), 2);
    expect(resultado.icms).toBeCloseTo(resultado.baseICMS * 0.17, 2);
  });

  it('protege contra entradas invalidas', () => {
    const vazio = calcularTributosImportacao();
    expect(vazio.valorAduaneiroBRL).toBe(0);
    expect(vazio.totalTributos).toBeCloseTo(vazio.taxaSiscomex, 2);

    const negativo = calcularTributosImportacao({ valorAduaneiroBRL: -5000, aliqII: -3, icmsRate: 300 });
    expect(negativo.valorAduaneiroBRL).toBe(0);
    expect(negativo.aliqII).toBe(0);
    expect(negativo.icmsRate).toBe(99);
  });

  it('expoe os regimes com fundamento legal legivel', () => {
    expect(Object.keys(REGIMES_PIS_COFINS)).toContain('reducao-hortifruti');
    expect(getRegimePisCofins('reducao-hortifruti').fundamento).toContain('10.865');
    expect(getRegimePisCofins('inexistente').id).toBe('integral');
  });
});
