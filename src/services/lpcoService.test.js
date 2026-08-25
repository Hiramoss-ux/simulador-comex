import { describe, expect, it } from 'vitest';
import {
  MODELOS_LPCO,
  MOMENTOS_ANUENCIA,
  STATUS_LPCO,
  avaliarTratamentoAdministrativo,
  cancelar,
  contarExigenciasAbertas,
  criarPedidoLPCO,
  cumprirExigencia,
  deferir,
  estaConcluido,
  getModeloLPCO,
  iniciarAnalise,
  indeferir,
  listarExigenciasPossiveis,
  listarModelosPorOrgao,
  registrarExigencia,
  submeterPedido,
  sugerirModelosPorNCM,
  validarPedido,
  vincularDeclaracao,
} from './lpcoService';
import { sugerirAnuentesPorNCM } from '../data/anuentes/orgaosAnuentes';

const DADOS_MAPA_VEGETAL = {
  ncm: '0802.12.00',
  mercadoria: 'Amendoa sem casca',
  nomeCientifico: 'Prunus dulcis',
  paisOrigem: 'US',
  fabricante: 'California Almond Growers',
  peso: '20000',
};

function pedidoMapaCompleto() {
  return criarPedidoLPCO({
    modeloId: 'I-MAPA-VEG',
    dados: DADOS_MAPA_VEGETAL,
    requerente: 'IMPORTADORA TESTE LTDA',
  });
}

describe('catalogo de modelos', () => {
  it('todo modelo aponta para um orgao e um momento de anuencia validos', () => {
    MODELOS_LPCO.forEach(modelo => {
      expect(MOMENTOS_ANUENCIA[modelo.momento]).toBeDefined();
      expect(modelo.camposObrigatorios.length).toBeGreaterThan(0);
    });
  });

  it('filtra modelos por orgao', () => {
    const modelos = listarModelosPorOrgao('mapa');
    expect(modelos.length).toBeGreaterThan(0);
    expect(modelos.every(modelo => modelo.orgaoId === 'mapa')).toBe(true);
  });

  it('devolve null para modelo inexistente', () => {
    expect(getModeloLPCO('NAO-EXISTE')).toBeNull();
  });
});

describe('criacao e validacao', () => {
  it('nasce em rascunho com numero do orgao', () => {
    const pedido = pedidoMapaCompleto();

    expect(pedido.status).toBe(STATUS_LPCO.RASCUNHO);
    expect(pedido.numero).toMatch(/^MAPA-\d{4}-\d{5}$/);
    expect(pedido.orgaoSigla).toBe('MAPA');
  });

  it('aponta campo obrigatorio faltando com rotulo legivel', () => {
    const pedido = criarPedidoLPCO({
      modeloId: 'I-MAPA-VEG',
      dados: { ...DADOS_MAPA_VEGETAL, nomeCientifico: '' },
    });
    const { valido, pendencias } = validarPedido(pedido);

    expect(valido).toBe(false);
    expect(pendencias.join(' ')).toMatch(/Nome científico/i);
  });

  it('aceita pedido com todos os campos preenchidos', () => {
    expect(validarPedido(pedidoMapaCompleto()).valido).toBe(true);
  });

  it('nao submete pedido incompleto', () => {
    const incompleto = criarPedidoLPCO({ modeloId: 'I-MAPA-VEG', dados: { ncm: '0802.12.00' } });
    const resultado = submeterPedido(incompleto);

    expect(resultado.status).toBe(STATUS_LPCO.RASCUNHO);
    expect(resultado.erroSubmissao.length).toBeGreaterThan(0);
  });
});

describe('maquina de estados', () => {
  it('percorre o caminho feliz ate o deferimento', () => {
    let pedido = submeterPedido(pedidoMapaCompleto());
    expect(pedido.status).toBe(STATUS_LPCO.PARA_ANALISE);

    pedido = iniciarAnalise(pedido);
    expect(pedido.status).toBe(STATUS_LPCO.EM_ANALISE);

    pedido = deferir(pedido);
    expect(pedido.status).toBe(STATUS_LPCO.DEFERIDO);
    expect(pedido.validoAte).toBeTruthy();
    expect(estaConcluido(pedido)).toBe(true);
  });

  it('exigencia interrompe a analise e volta apos o cumprimento', () => {
    let pedido = iniciarAnalise(submeterPedido(pedidoMapaCompleto()));
    const exigencia = listarExigenciasPossiveis('mapa')[0];

    pedido = registrarExigencia(pedido, exigencia);
    expect(pedido.status).toBe(STATUS_LPCO.EXIGENCIA);
    expect(contarExigenciasAbertas(pedido)).toBe(1);

    pedido = cumprirExigencia(pedido, exigencia.id, 'Certificado retificado anexado.');
    expect(pedido.status).toBe(STATUS_LPCO.EM_ANALISE);
    expect(contarExigenciasAbertas(pedido)).toBe(0);
  });

  it('mantem em exigencia enquanto houver pendencia aberta', () => {
    let pedido = iniciarAnalise(submeterPedido(pedidoMapaCompleto()));
    const [primeira, segunda] = listarExigenciasPossiveis('mapa');

    pedido = registrarExigencia(pedido, primeira);
    pedido = registrarExigencia(pedido, segunda);
    pedido = cumprirExigencia(pedido, primeira.id, 'Respondida.');

    expect(pedido.status).toBe(STATUS_LPCO.EXIGENCIA);
    expect(contarExigenciasAbertas(pedido)).toBe(1);
  });

  it('recusa deferimento com exigencia em aberto', () => {
    let pedido = iniciarAnalise(submeterPedido(pedidoMapaCompleto()));
    pedido = registrarExigencia(pedido, listarExigenciasPossiveis('mapa')[0]);

    const tentativa = deferir(pedido);
    expect(tentativa.status).toBe(STATUS_LPCO.EXIGENCIA);
    expect(tentativa.erroTransicao).toMatch(/exigência em aberto/i);
  });

  it('registra motivo no indeferimento', () => {
    const pedido = indeferir(iniciarAnalise(submeterPedido(pedidoMapaCompleto())), 'Produto sem habilitacao de origem.');

    expect(pedido.status).toBe(STATUS_LPCO.INDEFERIDO);
    expect(pedido.motivoIndeferimento).toMatch(/habilitacao/i);
  });

  it('acumula historico a cada transicao', () => {
    const pedido = deferir(iniciarAnalise(submeterPedido(pedidoMapaCompleto())));
    expect(pedido.historico.length).toBeGreaterThanOrEqual(4);
  });
});

describe('vinculacao a declaracao', () => {
  it('so vincula LPCO deferido', () => {
    const emAnalise = iniciarAnalise(submeterPedido(pedidoMapaCompleto()));
    const tentativa = vincularDeclaracao(emAnalise, '25BR00001234567');

    expect(tentativa.declaracaoVinculada).toBeNull();
    expect(tentativa.erroTransicao).toMatch(/deferido/i);
  });

  it('vincula apos o deferimento', () => {
    const deferido = deferir(iniciarAnalise(submeterPedido(pedidoMapaCompleto())));
    const vinculado = vincularDeclaracao(deferido, '25BR00001234567');

    expect(vinculado.declaracaoVinculada).toBe('25BR00001234567');
    expect(vinculado.status).toBe(STATUS_LPCO.DEFERIDO);
  });
});

describe('avaliarTratamentoAdministrativo', () => {
  it('libera quando nao ha LPCO exigido', () => {
    const resultado = avaliarTratamentoAdministrativo([]);
    expect(resultado.liberado).toBe(true);
    expect(resultado.observacoes.join(' ')).toMatch(/Portal Único/i);
  });

  it('trava com pedido em exigencia', () => {
    let pedido = iniciarAnalise(submeterPedido(pedidoMapaCompleto()));
    pedido = registrarExigencia(pedido, listarExigenciasPossiveis('mapa')[0]);

    const resultado = avaliarTratamentoAdministrativo([pedido]);
    expect(resultado.liberado).toBe(false);
    expect(resultado.impedimentos.join(' ')).toMatch(/exigência/i);
  });

  it('trava com pedido indeferido', () => {
    const pedido = indeferir(iniciarAnalise(submeterPedido(pedidoMapaCompleto())), 'Sem habilitacao.');
    expect(avaliarTratamentoAdministrativo([pedido]).liberado).toBe(false);
  });

  it('trava com pedido ainda em analise', () => {
    const pedido = iniciarAnalise(submeterPedido(pedidoMapaCompleto()));
    expect(avaliarTratamentoAdministrativo([pedido]).liberado).toBe(false);
  });

  it('ignora pedido cancelado', () => {
    const cancelado = cancelar(iniciarAnalise(submeterPedido(pedidoMapaCompleto())), 'Duplicidade.');
    expect(avaliarTratamentoAdministrativo([cancelado]).liberado).toBe(true);
  });

  it('libera com deferido, mas observa a falta de vinculacao', () => {
    const deferido = deferir(iniciarAnalise(submeterPedido(pedidoMapaCompleto())));
    const resultado = avaliarTratamentoAdministrativo([deferido]);

    expect(resultado.liberado).toBe(true);
    expect(resultado.observacoes.join(' ')).toMatch(/não vinculado/i);
  });

  it('libera limpo quando deferido e vinculado', () => {
    const vinculado = vincularDeclaracao(deferir(iniciarAnalise(submeterPedido(pedidoMapaCompleto()))), '25BR00001234567');
    const resultado = avaliarTratamentoAdministrativo([vinculado]);

    expect(resultado.liberado).toBe(true);
    expect(resultado.observacoes).toHaveLength(0);
  });
});

describe('sugerirModelosPorNCM', () => {
  it('sugere MAPA e ANVISA para NCM do capitulo 8', () => {
    const modelos = sugerirModelosPorNCM('0802.12.00', sugerirAnuentesPorNCM);
    const orgaos = new Set(modelos.map(modelo => modelo.orgaoId));

    expect(orgaos.has('mapa')).toBe(true);
    expect(orgaos.has('anvisa')).toBe(true);
  });

  it('sugere INMETRO para NCM do capitulo 85', () => {
    const modelos = sugerirModelosPorNCM('8516.60.00', sugerirAnuentesPorNCM);
    expect(modelos.some(modelo => modelo.orgaoId === 'inmetro')).toBe(true);
  });

  it('nao sugere nada para NCM sem controle mapeado', () => {
    expect(sugerirModelosPorNCM('7208.10.00', sugerirAnuentesPorNCM)).toHaveLength(0);
  });
});

describe('momentos de anuencia', () => {
  it('anuencia previa ao embarque carrega o alerta de licenciamento a posteriori', () => {
    expect(MOMENTOS_ANUENCIA.PREVIA_EMBARQUE.alerta).toMatch(/posteriori/i);
    expect(MOMENTOS_ANUENCIA.PREVIA_EMBARQUE.conferir).toBe(true);
  });
});
