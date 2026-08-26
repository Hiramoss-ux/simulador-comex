import { describe, expect, it } from 'vitest';
import { SITUACAO, avaliarCadeiaDespacho } from './despachoChainService';
import { criarCE, registrarPagamentoAFRMM, registrarPresencaCarga } from './siscargaService';
import { criarPedidoLPCO, deferir, iniciarAnalise, registrarExigencia, registrarPedido } from './lpcoService';

const DADOS_MAPA = {
  ncm: '0802.12.00',
  produtoCatalogo: '0000000045',
  produtoVersao: 2,
  fabricante: 'Fabricante cadastrado no Operador Estrangeiro',
  paisOrigem: 'US',
  paisAquisicao: 'US',
  quantidade: 20000,
};

function lpcoDeferido() {
  return deferir(iniciarAnalise(registrarPedido(criarPedidoLPCO({ modeloId: 'I-MAPA-VEG', dados: DADOS_MAPA }))));
}

function lpcoEmExigencia() {
  const pedido = iniciarAnalise(registrarPedido(criarPedidoLPCO({ modeloId: 'I-MAPA-VEG', dados: DADOS_MAPA })));
  return registrarExigencia(pedido, { id: 'x1', texto: 'Certificado sem nome cientifico.', gravidade: 'alta' });
}

function cargaPronta() {
  const ce = criarCE({ mercadoria: 'Amendoa', freteBase: 16950.09, despesasPortuarias: 1192.04 });
  return registrarPresencaCarga(registrarPagamentoAFRMM(ce), { recinto: 'Santos' });
}

const DUIMP_REGISTRADA = { numero: '25BR00001234567', canal: 'VERMELHO' };

describe('avaliarCadeiaDespacho', () => {
  it('operacao vazia deixa tudo pendente e nao permite registrar', () => {
    const cadeia = avaliarCadeiaDespacho({});

    expect(cadeia.podeRegistrar).toBe(false);
    expect(cadeia.concluidas).toBe(0);
    expect(cadeia.proximaPendencia.id).toBe('ce');
  });

  it('sem presenca de carga a parametrizacao nao libera', () => {
    const ce = registrarPagamentoAFRMM(criarCE({ mercadoria: 'Amendoa', freteBase: 10000 }));
    const cadeia = avaliarCadeiaDespacho({ ce });

    expect(cadeia.podeRegistrar).toBe(false);
    expect(cadeia.etapas.find(e => e.id === 'presenca').situacao).toBe(SITUACAO.PENDENTE);
  });

  it('presenca registrada libera o registro da declaracao', () => {
    const cadeia = avaliarCadeiaDespacho({ ce: cargaPronta() });

    expect(cadeia.podeRegistrar).toBe(true);
    expect(cadeia.etapas.find(e => e.id === 'presenca').situacao).toBe(SITUACAO.OK);
  });

  it('marca o tratamento administrativo como nao aplicavel quando nao ha LPCO', () => {
    const cadeia = avaliarCadeiaDespacho({ ce: cargaPronta() });
    const lpco = cadeia.etapas.find(e => e.id === 'lpco');

    expect(lpco.situacao).toBe(SITUACAO.NAO_APLICAVEL);
    expect(lpco.detalhe).toMatch(/Portal Único/i);
  });

  it('LPCO em exigencia trava o desembaraco, nao o registro', () => {
    const cadeia = avaliarCadeiaDespacho({ ce: cargaPronta(), lpcos: [lpcoEmExigencia()] });

    expect(cadeia.podeRegistrar).toBe(true);
    expect(cadeia.podeDesembaracar).toBe(false);
    expect(cadeia.etapas.find(e => e.id === 'lpco').situacao).toBe(SITUACAO.PENDENTE);
  });

  it('LPCO deferido libera o desembaraco', () => {
    const cadeia = avaliarCadeiaDespacho({ ce: cargaPronta(), lpcos: [lpcoDeferido()] });
    expect(cadeia.podeDesembaracar).toBe(true);
  });

  it('AFRMM em aberto nao impede registrar nem desembaracar, so entregar', () => {
    const ce = registrarPresencaCarga(criarCE({ mercadoria: 'Amendoa', freteBase: 10000 }), { recinto: 'Santos' });
    const cadeia = avaliarCadeiaDespacho({ ce, lpcos: [lpcoDeferido()], duimp: DUIMP_REGISTRADA, desembaracada: true });

    expect(cadeia.podeRegistrar).toBe(true);
    expect(cadeia.podeDesembaracar).toBe(true);
    expect(cadeia.podeEntregar).toBe(false);
    expect(cadeia.impedimentosEntrega.join(' ')).toMatch(/AFRMM/);
  });

  it('cadeia completa fecha todas as etapas aplicaveis', () => {
    const cadeia = avaliarCadeiaDespacho({
      ce: cargaPronta(),
      lpcos: [lpcoDeferido()],
      duimp: DUIMP_REGISTRADA,
      desembaracada: true,
    });

    expect(cadeia.podeEntregar).toBe(true);
    expect(cadeia.concluidas).toBe(cadeia.total);
    expect(cadeia.proximaPendencia).toBeNull();
  });

  it('canal so aparece depois do registro', () => {
    const semRegistro = avaliarCadeiaDespacho({ ce: cargaPronta() });
    expect(semRegistro.etapas.find(e => e.id === 'canal').situacao).toBe(SITUACAO.PENDENTE);

    const comRegistro = avaliarCadeiaDespacho({ ce: cargaPronta(), duimp: DUIMP_REGISTRADA });
    expect(comRegistro.etapas.find(e => e.id === 'canal').situacao).toBe(SITUACAO.OK);
  });

  it('desoneracao do AFRMM dispensa o recolhimento na cadeia', () => {
    const ce = registrarPresencaCarga(
      criarCE({ mercadoria: 'Insumo', freteBase: 10000, desoneracao: 'drawback' }),
      { recinto: 'Santos' },
    );
    const cadeia = avaliarCadeiaDespacho({ ce, duimp: DUIMP_REGISTRADA, desembaracada: true });

    expect(cadeia.etapas.find(e => e.id === 'afrmm').situacao).toBe(SITUACAO.OK);
    expect(cadeia.podeEntregar).toBe(true);
  });

  it('aponta a proxima pendencia na ordem da cadeia', () => {
    const ce = criarCE({ mercadoria: 'Amendoa', freteBase: 10000 });
    const cadeia = avaliarCadeiaDespacho({ ce });

    expect(cadeia.proximaPendencia.id).toBe('afrmm');
  });
});
