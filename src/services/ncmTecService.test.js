import { describe, expect, it } from 'vitest';
import {
  AVISO_TEC_DESCONHECIDA,
  ORIGEM_TEC,
  aliquotaII,
  avaliarApuracao,
  cobertura,
  origemTEC,
  rotularTEC,
  temTEC,
} from './ncmTecService';
import { getFullNCMList } from '../utils/useNCMList';
import { ncmList } from '../data/comexReferenceData';
import tipiData from '../data/tipiNCM.json';

/**
 * Guarda de honestidade da aliquota de II.
 *
 * A TIPI embarcada nao traz TEC. Estes testes existem para impedir que o
 * `tec: 0` volte: zero afirmado faz o simulador apresentar II de R$ 0,00 como
 * calculo concluido para quase toda NCM, o que subestima o custo em silencio.
 */

describe('temTEC', () => {
  it('reconhece aliquota conhecida, inclusive zero legitimo', () => {
    expect(temTEC({ tec: 10 })).toBe(true);
    expect(temTEC({ tec: 0 })).toBe(true); // zero curado e valido
  });

  it('recusa null, undefined e nao-numero', () => {
    expect(temTEC({ tec: null })).toBe(false);
    expect(temTEC({})).toBe(false);
    expect(temTEC(null)).toBe(false);
    expect(temTEC({ tec: 'n/d' })).toBe(false);
    expect(temTEC({ tec: NaN })).toBe(false);
  });
});

describe('aliquotaII', () => {
  it('devolve a aliquota e marca como apurada quando conhecida', () => {
    const r = aliquotaII({ tec: 9 });
    expect(r.aliquota).toBe(9);
    expect(r.apurado).toBe(true);
  });

  it('devolve zero mas marca como NAO apurada quando desconhecida', () => {
    const r = aliquotaII({ tec: null });
    expect(r.aliquota).toBe(0);
    expect(r.apurado).toBe(false);
    expect(r.origem).toBe(ORIGEM_TEC.DESCONHECIDA);
  });

  it('o zero devolvido nunca deve ser lido como resultado', () => {
    // Documenta a razao de existir do campo `apurado`: o motor precisa de um
    // numero, a tela precisa saber que aquele numero nao vale.
    const { aliquota, apurado } = aliquotaII({});
    expect(aliquota).toBe(0);
    expect(apurado).toBe(false);
  });
});

describe('origemTEC', () => {
  it('NCM personalizada tem origem propria', () => {
    expect(origemTEC({ tec: 12, _custom: true })).toBe(ORIGEM_TEC.PERSONALIZADA);
  });

  it('respeita a origem declarada', () => {
    expect(origemTEC({ tec: 12, tecOrigem: ORIGEM_TEC.OFICIAL })).toBe(ORIGEM_TEC.OFICIAL);
  });

  it('sem TEC, a origem e desconhecida', () => {
    expect(origemTEC({ tec: null, tecOrigem: ORIGEM_TEC.OFICIAL })).toBe(ORIGEM_TEC.DESCONHECIDA);
  });
});

describe('rotularTEC', () => {
  it('mostra percentual quando sabe e n/d quando nao sabe', () => {
    expect(rotularTEC({ tec: 16 })).toBe('16%');
    expect(rotularTEC({ tec: 0 })).toBe('0%');
    expect(rotularTEC({ tec: null })).toBe('n/d');
  });
});

describe('avaliarApuracao', () => {
  it('total e final quando o II foi apurado', () => {
    const r = avaliarApuracao({ tec: 9 });
    expect(r.totalParcial).toBe(false);
    expect(r.aviso).toBeNull();
  });

  it('total e parcial e traz aviso quando nao foi', () => {
    const r = avaliarApuracao({ tec: null });
    expect(r.totalParcial).toBe(true);
    expect(r.aviso).toBe(AVISO_TEC_DESCONHECIDA);
  });
});

describe('a lista montada nao pode inventar TEC', () => {
  const lista = getFullNCMList();

  it('a TIPI embarcada realmente nao traz TEC', () => {
    // Se um dia a TIPI passar a trazer, este teste avisa para revisar a montagem.
    expect(tipiData.every(t => !('tec' in t))).toBe(true);
  });

  it('NCM que so existe na TIPI fica com TEC desconhecida, nao zero', () => {
    const soTipi = lista.find(n => !ncmList.some(c => c.code === n.code));

    expect(soTipi, 'nenhuma NCM apenas-TIPI encontrada').toBeTruthy();
    expect(soTipi.tec).toBeNull();
    expect(temTEC(soTipi)).toBe(false);
  });

  it('as NCMs curadas mantem a aliquota conferida', () => {
    const cafe = lista.find(n => n.code === '0901.21.00');
    expect(cafe.tec).toBe(10);
    expect(temTEC(cafe)).toBe(true);
  });

  it('a cobertura declara honestamente o tamanho do buraco', () => {
    const c = cobertura(lista);

    expect(c.total).toBeGreaterThan(10000);
    expect(c.comTEC).toBe(ncmList.length);
    expect(c.semTEC).toBeGreaterThan(10000);
    expect(c.percentual).toBeLessThan(1);
  });

  /**
   * Segundo problema da TIPI embarcada, documentado aqui para nao passar
   * despercebido: 483 codigos aparecem mais de uma vez com IPI conflitante,
   * tipicamente 0 contra NT. Sao coisas diferentes — aliquota zero e
   * tributado, NT esta fora do campo de incidencia — e a montagem em Map fica
   * com a ultima ocorrencia, de forma arbitraria.
   *
   * Resolver exige a TIPI oficial. Ate la, o teste trava o tamanho do
   * problema para que ele nao cresca sem ninguem ver.
   */
  it('registra os codigos duplicados com IPI conflitante na TIPI embarcada', () => {
    const porCodigo = new Map();
    tipiData.forEach(t => {
      if (!porCodigo.has(t.code)) porCodigo.set(t.code, new Set());
      porCodigo.get(t.code).add(String(t.ipi));
    });

    const conflitantes = [...porCodigo.entries()].filter(([, ipis]) => ipis.size > 1);

    expect(tipiData.length).toBe(11103);
    expect(porCodigo.size).toBe(10521);
    expect(conflitantes.length).toBeLessThanOrEqual(483);
  });

  it('nenhuma entrada apenas-TIPI carrega tec numerico', () => {
    const inventadas = lista.filter(
      n => !ncmList.some(c => c.code === n.code) && !n._custom && typeof n.tec === 'number',
    );
    expect(inventadas, `${inventadas.length} NCMs com TEC inventada`).toHaveLength(0);
  });
});
