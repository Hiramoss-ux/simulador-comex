import { describe, expect, it } from 'vitest';
import {
  HIPOTESES_DESONERACAO,
  STATUS_CE,
  TIPOS_BLOQUEIO,
  TIPOS_CE,
  TUM_VALOR,
  aplicarBloqueio,
  avaliarProntidaoParaDeclaracao,
  avaliarProntidaoParaEntrega,
  calcularAFRMM,
  criarCE,
  descreverEtapasCarga,
  desconsolidar,
  entregarCarga,
  gerarNumeroCE,
  registrarPagamentoAFRMM,
  registrarPresencaCarga,
  removerBloqueio,
  retificarCE,
  validarNumeroCE,
} from './siscargaService';

/**
 * Teste de ouro do AFRMM, conferido contra a operacao real de amendoa
 * (casoAmendoaCanalVermelho): frete BRL 16.950,09 e AFRMM 1.451,37.
 *
 * 1.451,37 / 0,08 = 18.142,13, ou seja R$ 1.192,04 acima do frete puro.
 * O documento real confirma as duas coisas ao mesmo tempo: a aliquota de 8%
 * do longo curso e o fato de a base ser a remuneracao do transporte
 * (frete + despesas portuarias), nao o frete isolado.
 */
describe('calcularAFRMM', () => {
  it('reproduz o AFRMM da operacao real de amendoa', () => {
    const resultado = calcularAFRMM({
      freteBase: 16950.09,
      despesasPortuarias: 1192.04,
      tipoNavegacao: 'LONGO_CURSO',
    });

    expect(resultado.afrmm).toBe(1451.37);
    expect(resultado.base).toBe(18142.13);
    expect(resultado.aliquota).toBe(0.08);
  });

  it('aplicar a aliquota so sobre o frete subestima o adicional', () => {
    const soFrete = calcularAFRMM({ freteBase: 16950.09, tipoNavegacao: 'LONGO_CURSO' });
    expect(soFrete.afrmm).toBeLessThan(1451.37);
  });

  it('cobra TUM por CE emitido', () => {
    const um = calcularAFRMM({ freteBase: 1000 });
    const tres = calcularAFRMM({ freteBase: 1000, quantidadeCEs: 3 });

    expect(um.tum).toBe(TUM_VALOR);
    expect(tres.tum).toBe(TUM_VALOR * 3);
    expect(tres.total).toBe(tres.afrmm + tres.tum);
  });

  it('zera o adicional nas hipoteses de desoneracao', () => {
    HIPOTESES_DESONERACAO.forEach(hipotese => {
      const resultado = calcularAFRMM({ freteBase: 50000, desoneracao: hipotese.id });
      expect(resultado.afrmm).toBe(0);
      expect(resultado.desoneracao.id).toBe(hipotese.id);
    });
  });

  it('mantem a TUM mesmo com o AFRMM desonerado', () => {
    const resultado = calcularAFRMM({ freteBase: 50000, desoneracao: 'drawback' });
    expect(resultado.tum).toBe(TUM_VALOR);
  });

  it('marca a navegacao fluvial como aliquota a conferir', () => {
    const resultado = calcularAFRMM({ freteBase: 1000, tipoNavegacao: 'FLUVIAL_LACUSTRE' });
    expect(resultado.conferirAliquota).toBe(true);
  });

  it('cai no longo curso quando o tipo e desconhecido', () => {
    const resultado = calcularAFRMM({ freteBase: 1000, tipoNavegacao: 'INEXISTENTE' });
    expect(resultado.aliquota).toBe(0.08);
  });
});

describe('numeracao de CE Mercante', () => {
  it('gera numero com 15 digitos', () => {
    expect(gerarNumeroCE()).toMatch(/^\d{15}$/);
  });

  it('valida apenas numeros de 15 digitos', () => {
    expect(validarNumeroCE(gerarNumeroCE())).toBe(true);
    expect(validarNumeroCE('123')).toBe(false);
    expect(validarNumeroCE('')).toBe(false);
    expect(validarNumeroCE(null)).toBe(false);
  });
});

describe('ciclo de vida do CE', () => {
  const baseCE = () =>
    criarCE({
      tipo: 'HOUSE',
      mercadoria: 'Amendoa sem casca',
      pesoBruto: 20000,
      volumes: 1000,
      freteBase: 16950.09,
      despesasPortuarias: 1192.04,
    });

  it('nasce manifestado, sem presenca e sem AFRMM pago', () => {
    const ce = baseCE();
    expect(ce.status).toBe(STATUS_CE.MANIFESTADO);
    expect(ce.presencaCarga).toBeNull();
    expect(ce.afrmmPago).toBe(false);
    expect(ce.custos.afrmm).toBe(1451.37);
  });

  it('registra presenca de carga e detecta divergencia de peso', () => {
    const ce = registrarPresencaCarga(baseCE(), { recinto: 'Porto de Santos', pesoAferido: 21000, volumesAferidos: 1000 });

    expect(ce.status).toBe(STATUS_CE.PRESENCA_REGISTRADA);
    expect(ce.presencaCarga.divergenciaPeso).toBe(true);
    expect(ce.presencaCarga.divergenciaVolumes).toBe(false);
  });

  it('nao acusa divergencia dentro da tolerancia de 2%', () => {
    const ce = registrarPresencaCarga(baseCE(), { pesoAferido: 20100, volumesAferidos: 1000 });
    expect(ce.presencaCarga.divergenciaPeso).toBe(false);
  });

  it('vincula houses ao master na desconsolidacao', () => {
    const master = criarCE({ tipo: 'MASTER', mercadoria: 'Carga consolidada' });
    const house = criarCE({ tipo: 'HOUSE', mercadoria: 'Amendoa' });
    const desconsolidado = desconsolidar(master, [house]);

    expect(desconsolidado.status).toBe(STATUS_CE.DESCONSOLIDADO);
    expect(desconsolidado.houseCEs).toContain(house.numero);
  });

  it('guarda o historico de retificacao', () => {
    const ce = retificarCE(baseCE(), 'pesoBruto', 20000, 21000, 'Peso corrigido apos pesagem no recinto.');

    expect(ce.pesoBruto).toBe(21000);
    expect(ce.retificacoes).toHaveLength(1);
    expect(ce.retificacoes[0].valorAnterior).toBe(20000);
  });
});

describe('bloqueios', () => {
  it('aplica e remove bloqueio sem duplicar', () => {
    let ce = criarCE({ mercadoria: 'Teste' });
    ce = aplicarBloqueio(ce, 'AFRMM');
    ce = aplicarBloqueio(ce, 'AFRMM');

    expect(ce.bloqueios).toHaveLength(1);

    ce = removerBloqueio(ce, 'AFRMM');
    expect(ce.bloqueios).toHaveLength(0);
  });

  it('pagamento do AFRMM derruba o bloqueio da Marinha Mercante', () => {
    let ce = aplicarBloqueio(criarCE({ mercadoria: 'Teste' }), 'AFRMM');
    ce = registrarPagamentoAFRMM(ce);

    expect(ce.afrmmPago).toBe(true);
    expect(ce.bloqueios.some(b => b.tipo === 'AFRMM')).toBe(false);
  });

  it('separa bloqueio que trava desembaraco de bloqueio que so trava entrega', () => {
    expect(TIPOS_BLOQUEIO.AFRMM.impedeDesembaraco).toBe(false);
    expect(TIPOS_BLOQUEIO.AFRMM.impedeEntrega).toBe(true);
    expect(TIPOS_BLOQUEIO.RECEITA.impedeDesembaraco).toBe(true);
  });
});

describe('avaliarProntidaoParaDeclaracao', () => {
  it('sem CE nao ha o que parametrizar', () => {
    const resultado = avaliarProntidaoParaDeclaracao(null);
    expect(resultado.pronto).toBe(false);
  });

  it('exige presenca de carga registrada', () => {
    const resultado = avaliarProntidaoParaDeclaracao(criarCE({ mercadoria: 'Teste' }));

    expect(resultado.pronto).toBe(false);
    expect(resultado.impedimentos.join(' ')).toMatch(/Presenca de carga|Presença de carga/i);
  });

  it('libera com presenca registrada e sem bloqueio', () => {
    const ce = registrarPresencaCarga(criarCE({ mercadoria: 'Teste' }), { recinto: 'Santos' });
    expect(avaliarProntidaoParaDeclaracao(ce).pronto).toBe(true);
  });

  it('bloqueio de AFRMM nao impede a parametrizacao', () => {
    let ce = registrarPresencaCarga(criarCE({ mercadoria: 'Teste' }), { recinto: 'Santos' });
    ce = aplicarBloqueio(ce, 'AFRMM');

    expect(avaliarProntidaoParaDeclaracao(ce).pronto).toBe(true);
  });

  it('bloqueio da Receita impede a parametrizacao', () => {
    let ce = registrarPresencaCarga(criarCE({ mercadoria: 'Teste' }), { recinto: 'Santos' });
    ce = aplicarBloqueio(ce, 'RECEITA');

    expect(avaliarProntidaoParaDeclaracao(ce).pronto).toBe(false);
  });

  it('avisa que a declaracao se vincula ao house, nao ao master', () => {
    const master = desconsolidar(criarCE({ tipo: 'MASTER' }), [criarCE({ tipo: 'HOUSE' })]);
    const comPresenca = registrarPresencaCarga(master, { recinto: 'Santos' });
    const resultado = avaliarProntidaoParaDeclaracao(comPresenca);

    expect(resultado.pronto).toBe(false);
    expect(resultado.impedimentos.join(' ')).toMatch(/house/i);
  });
});

describe('avaliarProntidaoParaEntrega', () => {
  const cePronto = () => {
    let ce = registrarPresencaCarga(criarCE({ mercadoria: 'Teste', freteBase: 10000 }), { recinto: 'Santos' });
    ce = registrarPagamentoAFRMM(ce);
    return ce;
  };

  it('exige desembaraco', () => {
    const resultado = avaliarProntidaoParaEntrega(cePronto(), { desembaracada: false });
    expect(resultado.pronto).toBe(false);
    expect(resultado.impedimentos.join(' ')).toMatch(/desembara/i);
  });

  it('exige AFRMM recolhido', () => {
    const ce = registrarPresencaCarga(criarCE({ mercadoria: 'Teste', freteBase: 10000 }), { recinto: 'Santos' });
    const resultado = avaliarProntidaoParaEntrega(ce, { desembaracada: true });

    expect(resultado.pronto).toBe(false);
    expect(resultado.impedimentos.join(' ')).toMatch(/AFRMM/);
  });

  it('dispensa o recolhimento quando ha desoneracao', () => {
    const ce = registrarPresencaCarga(
      criarCE({ mercadoria: 'Teste', freteBase: 10000, desoneracao: 'drawback' }),
      { recinto: 'Santos' },
    );

    expect(avaliarProntidaoParaEntrega(ce, { desembaracada: true }).pronto).toBe(true);
  });

  it('bloqueio do depositario impede a entrega', () => {
    const ce = aplicarBloqueio(cePronto(), 'DEPOSITARIO');
    expect(avaliarProntidaoParaEntrega(ce, { desembaracada: true }).pronto).toBe(false);
  });

  it('libera com tudo cumprido', () => {
    const resultado = avaliarProntidaoParaEntrega(cePronto(), { desembaracada: true });
    expect(resultado.pronto).toBe(true);
    expect(resultado.impedimentos).toHaveLength(0);
  });

  it('marca o CE como entregue', () => {
    expect(entregarCarga(cePronto()).status).toBe(STATUS_CE.ENTREGUE);
  });
});

describe('descreverEtapasCarga', () => {
  it('avanca as etapas conforme a carga progride', () => {
    let ce = criarCE({ tipo: TIPOS_CE.HOUSE.id, mercadoria: 'Teste', freteBase: 10000 });
    const inicio = descreverEtapasCarga(ce);
    expect(inicio.find(e => e.id === 'presenca').concluida).toBe(false);

    ce = registrarPagamentoAFRMM(ce);
    ce = registrarPresencaCarga(ce, { recinto: 'Santos' });
    ce = entregarCarga(ce);

    const fim = descreverEtapasCarga(ce);
    expect(fim.every(etapa => etapa.concluida)).toBe(true);
  });
});
