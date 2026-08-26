import { describe, expect, it } from 'vitest';
import {
  MODELOS_LPCO,
  PRAZO_CANCELAMENTO_AUTOMATICO_DIAS,
  RETIFICAVEL,
  STATUS_CANCELAVEIS_PELO_IMPORTADOR,
  STATUS_LPCO,
  aplicarCancelamentoAutomatico,
  atribuirCanalAnuente,
  avaliarTratamentoAdministrativo,
  avaliarVinculacao,
  cancelar,
  confirmarPagamentoTaxa,
  contarExigenciasAbertas,
  criarPedidoLPCO,
  deferir,
  gerarNumeroLPCO,
  gerarNumeroRascunho,
  iniciarAnalise,
  iniciarInspecao,
  indeferir,
  interporRecurso,
  listarExigenciasPossiveis,
  podeSerEditadoPeloImportador,
  registrarExigencia,
  registrarPedido,
  responderExigencia,
  solicitar,
  sugerirModelosPorNCM,
  validarNumeroLPCO,
  validarPedido,
  vincularDuimp,
} from './lpcoService';
import { sugerirAnuentesPorNCM } from '../data/anuentes/orgaosAnuentes';

/**
 * Regras conferidas contra o "Manual de Preenchimento do Modulo TA/LPCO -
 * Visao Importador", versao 23/07/2026, release Parana. Os itens do manual
 * citados em cada bloco sao a fonte da asercao: se o manual mudar, estes
 * testes sao o ponto de partida da atualizacao.
 */

const DADOS_MAPA = {
  ncm: '0802.12.00',
  produtoCatalogo: '0000000045',
  produtoVersao: 2,
  fabricante: 'Fabricante cadastrado no Operador Estrangeiro',
  paisOrigem: 'US',
  paisAquisicao: 'US',
  quantidade: 25000,
};

function pedidoMapa() {
  return criarPedidoLPCO({ modeloId: 'I-MAPA-VEG', dados: DADOS_MAPA, requerente: 'IMPORTADORA TESTE' });
}

function pedidoEmAnalise() {
  return iniciarAnalise(registrarPedido(pedidoMapa()));
}

describe('numeracao (manual, itens 2.1 e 2.4)', () => {
  it('LPCO registrado usa letra I, ano com 2 digitos e 8 digitos', () => {
    expect(gerarNumeroLPCO(2026)).toMatch(/^I26\d{8}$/);
  });

  it('rascunho usa letra R, ano com 2 digitos e 8 digitos', () => {
    expect(gerarNumeroRascunho(2026)).toMatch(/^R26\d{8}$/);
  });

  it('valida numero de importacao e de exportacao', () => {
    expect(validarNumeroLPCO('I2600000123')).toBe(true);
    expect(validarNumeroLPCO('E1700000124')).toBe(true);
    expect(validarNumeroLPCO('R2600000123')).toBe(false);
    expect(validarNumeroLPCO('I123')).toBe(false);
  });
});

describe('catalogo de modelos', () => {
  it('todo modelo declara as propriedades que o Portal mostra em Informacoes Gerais', () => {
    MODELOS_LPCO.forEach(modelo => {
      expect(typeof modelo.previoAoEmbarque).toBe('boolean');
      expect(typeof modelo.impedeDesembaraco).toBe('boolean');
      expect(typeof modelo.passivelInspecao).toBe('boolean');
      expect(typeof modelo.requerTaxa).toBe('boolean');
      expect(Object.values(RETIFICAVEL)).toContain(modelo.retificavel);
      expect(modelo.numeroTA).toBeTruthy();
    });
  });
});

describe('registro do pedido (manual, item 2.2)', () => {
  it('nasce em rascunho com numeracao de rascunho', () => {
    const pedido = pedidoMapa();
    expect(pedido.status).toBe(STATUS_LPCO.RASCUNHO);
    expect(pedido.numero).toMatch(/^R\d{10}$/);
  });

  it('nao registra com campo obrigatorio em branco', () => {
    const incompleto = criarPedidoLPCO({ modeloId: 'I-MAPA-VEG', dados: { ncm: '0802.12.00' } });
    const resultado = registrarPedido(incompleto);

    expect(resultado.status).toBe(STATUS_LPCO.RASCUNHO);
    expect(resultado.erroSubmissao.length).toBeGreaterThan(0);
  });

  it('ao registrar troca a numeracao de rascunho pela definitiva', () => {
    const registrado = registrarPedido(pedidoMapa());
    expect(registrado.numero).toMatch(/^I\d{10}$/);
    expect(registrado.status).toBe(STATUS_LPCO.PARA_ANALISE);
  });

  it('aponta campo faltando com rotulo legivel', () => {
    const pedido = criarPedidoLPCO({ modeloId: 'I-MAPA-VEG', dados: { ...DADOS_MAPA, produtoCatalogo: '' } });
    const { valido, pendencias } = validarPedido(pedido);

    expect(valido).toBe(false);
    expect(pendencias.join(' ')).toMatch(/Código do produto no Catálogo/i);
  });
});

describe('taxa de anuencia (manual, item 6.2)', () => {
  it('modelo com taxa nasce em Aguardando pagamento, nao em Para analise', () => {
    const anvisa = criarPedidoLPCO({
      modeloId: 'I-ANVISA-ALIM',
      dados: { ncm: '2008.19.00', produtoCatalogo: '0000000091', fabricante: 'F', finalidade: 'Comercial', categoriaRegulatoria: '80' },
    });

    expect(registrarPedido(anvisa).status).toBe(STATUS_LPCO.AGUARDANDO_PAGAMENTO);
  });

  it('modelo sem taxa vai direto para Para analise', () => {
    expect(registrarPedido(pedidoMapa()).status).toBe(STATUS_LPCO.PARA_ANALISE);
  });

  it('confirmacao do pagamento libera para analise', () => {
    const anvisa = registrarPedido(criarPedidoLPCO({
      modeloId: 'I-ANVISA-ALIM',
      dados: { ncm: '2008.19.00', produtoCatalogo: '0000000091', fabricante: 'F', finalidade: 'Comercial', categoriaRegulatoria: '80' },
    }));

    expect(confirmarPagamentoTaxa(anvisa).status).toBe(STATUS_LPCO.PARA_ANALISE);
  });

  it('nao ha pagamento a confirmar fora da situacao Aguardando pagamento', () => {
    expect(confirmarPagamentoTaxa(registrarPedido(pedidoMapa())).erroTransicao).toMatch(/Aguardando pagamento/i);
  });
});

describe('exigencia (manual, item 6.4)', () => {
  it('resposta leva a Resposta de exigencia, nao de volta a Em analise', () => {
    let pedido = registrarExigencia(pedidoEmAnalise(), listarExigenciasPossiveis('mapa')[0]);
    expect(pedido.status).toBe(STATUS_LPCO.EM_EXIGENCIA);

    pedido = responderExigencia(pedido, listarExigenciasPossiveis('mapa')[0].id, 'Certificado retificado anexado.');
    expect(pedido.status).toBe(STATUS_LPCO.RESPOSTA_EXIGENCIA);
    expect(contarExigenciasAbertas(pedido)).toBe(0);
  });

  it('so responde quem esta em exigencia', () => {
    expect(responderExigencia(pedidoEmAnalise(), 'x', 'y').erroTransicao).toMatch(/em exig/i);
  });

  it('cancela automaticamente apos 90 dias em exigencia', () => {
    const pedido = registrarExigencia(pedidoEmAnalise(), listarExigenciasPossiveis('mapa')[0]);
    const futuro = new Date(Date.now() + (PRAZO_CANCELAMENTO_AUTOMATICO_DIAS + 1) * 86400000);

    const resultado = aplicarCancelamentoAutomatico(pedido, futuro);
    expect(resultado.status).toBe(STATUS_LPCO.CANCELADO);
    expect(resultado.historico.at(-1).descricao).toMatch(/automaticamente/i);
  });

  it('nao cancela antes do prazo', () => {
    const pedido = registrarExigencia(pedidoEmAnalise(), listarExigenciasPossiveis('mapa')[0]);
    const futuro = new Date(Date.now() + 30 * 86400000);

    expect(aplicarCancelamentoAutomatico(pedido, futuro).status).toBe(STATUS_LPCO.EM_EXIGENCIA);
  });
});

describe('deferimento (manual, item 6.5)', () => {
  it('defere a partir de Em analise e grava vigencia', () => {
    const deferido = deferir(pedidoEmAnalise());

    expect(deferido.status).toBe(STATUS_LPCO.DEFERIDO);
    expect(deferido.inicioVigencia).toBeTruthy();
    expect(deferido.fimVigencia).toBeTruthy();
  });

  it('defere a partir de Resposta de exigencia', () => {
    let pedido = registrarExigencia(pedidoEmAnalise(), listarExigenciasPossiveis('mapa')[0]);
    pedido = responderExigencia(pedido, listarExigenciasPossiveis('mapa')[0].id, 'ok');

    expect(deferir(pedido).status).toBe(STATUS_LPCO.DEFERIDO);
  });

  it('nao defere enquanto o LPCO esta em exigencia', () => {
    const pedido = registrarExigencia(pedidoEmAnalise(), listarExigenciasPossiveis('mapa')[0]);
    expect(deferir(pedido).erroTransicao).toMatch(/Em exigência/i);
    expect(deferir(pedido).status).toBe(STATUS_LPCO.EM_EXIGENCIA);
  });

  it('nao defere com exigencia aberta mesmo em situacao que normalmente permite', () => {
    // Exigencia aberta em Em analise: o anuente ainda nao recebeu resposta.
    const pedido = { ...registrarExigencia(pedidoEmAnalise(), listarExigenciasPossiveis('mapa')[0]), status: STATUS_LPCO.EM_ANALISE };
    expect(deferir(pedido).erroTransicao).toMatch(/sem resposta/i);
  });

  it('recusa deferir a partir de rascunho', () => {
    expect(deferir(pedidoMapa()).erroTransicao).toMatch(/não é possível deferir/i);
  });

  it('o anuente pode fixar validade diferente do padrao do modelo', () => {
    const deferido = deferir(pedidoEmAnalise(), { validadeDias: 30 });
    const dias = Math.round(
      (new Date(deferido.fimVigencia).getTime() - new Date(deferido.inicioVigencia).getTime()) / 86400000,
    );
    expect(dias).toBe(30);
  });
});

describe('recurso e cancelamento (manual, itens 6.6 e 6.7)', () => {
  it('cabe recurso contra indeferimento', () => {
    const indeferido = indeferir(pedidoEmAnalise(), 'Documento insuficiente.');
    expect(interporRecurso(indeferido, 'Anexo laudo complementar.').status).toBe(STATUS_LPCO.RECURSO_INDEFERIMENTO);
  });

  it('nao cabe recurso fora do indeferimento', () => {
    expect(interporRecurso(pedidoEmAnalise()).erroTransicao).toMatch(/indeferido/i);
  });

  it('cancela nas quatro situacoes previstas', () => {
    STATUS_CANCELAVEIS_PELO_IMPORTADOR.forEach(status => {
      const pedido = { ...pedidoEmAnalise(), status };
      expect(cancelar(pedido, 'teste').status).toBe(STATUS_LPCO.CANCELADO);
    });
  });

  it('nao cancela LPCO ja deferido', () => {
    expect(cancelar(deferir(pedidoEmAnalise())).erroTransicao).toMatch(/não pode ser cancelado/i);
  });
});

describe('inspecao e canal do anuente (manual, item 11)', () => {
  it('so vai a inspecao modelo passivel de inspecao', () => {
    const saude = registrarPedido(criarPedidoLPCO({
      modeloId: 'I-ANVISA-SAUDE',
      dados: { ncm: '9018.90.99', produtoCatalogo: '1', registroAnvisa: '123', finalidade: 'Comercial', categoriaRegulatoria: '10' },
    }));

    expect(iniciarInspecao(saude).erroTransicao).toMatch(/não é passível de inspeção/i);
    expect(iniciarInspecao(pedidoEmAnalise()).status).toBe(STATUS_LPCO.EM_INSPECAO);
  });

  it('canal do anuente nao se confunde com a parametrizacao da RFB', () => {
    const comCanal = atribuirCanalAnuente(iniciarInspecao(pedidoEmAnalise()), 'VERMELHO');
    expect(comCanal.canalAnuente).toBe('VERMELHO');
    expect(comCanal.historico.at(-1).descricao).toMatch(/não se relaciona com a parametrização da RFB/i);
  });
});

describe('vinculacao a Duimp (manual, item 7)', () => {
  const duimpBase = {
    numero: '26BR0001126569',
    dataRegistro: new Date().toISOString().slice(0, 10),
    produtoCodigo: '0000000045',
    produtoVersao: 2,
    paisAquisicao: 'US',
    quantidade: 25000,
  };

  it('exige LPCO deferido', () => {
    const resultado = avaliarVinculacao(pedidoEmAnalise(), duimpBase);
    expect(resultado.permitida).toBe(false);
    expect(resultado.impedimentos.join(' ')).toMatch(/precisa estar deferido/i);
  });

  it('bloqueia versao de produto divergente e aponta a compatibilizacao', () => {
    const resultado = avaliarVinculacao(deferir(pedidoEmAnalise()), { ...duimpBase, produtoVersao: 3 });

    expect(resultado.permitida).toBe(false);
    expect(resultado.impedimentos.join(' ')).toMatch(/compatibiliza/i);
  });

  it('bloqueia pais de aquisicao divergente', () => {
    const resultado = avaliarVinculacao(deferir(pedidoEmAnalise()), { ...duimpBase, paisAquisicao: 'AE' });
    expect(resultado.impedimentos.join(' ')).toMatch(/País de aquisição/i);
  });

  it('bloqueia quantidade acima do saldo autorizado', () => {
    const resultado = avaliarVinculacao(deferir(pedidoEmAnalise()), { ...duimpBase, quantidade: 30000 });
    expect(resultado.impedimentos.join(' ')).toMatch(/não possui saldo/i);
  });

  it('consome saldo a cada vinculacao', () => {
    let pedido = deferir(pedidoEmAnalise());
    pedido = vincularDuimp(pedido, { ...duimpBase, quantidade: 20000 });

    expect(pedido.duimpsVinculadas).toHaveLength(1);
    expect(avaliarVinculacao(pedido, { ...duimpBase, quantidade: 10000 }).permitida).toBe(false);
  });

  it('permite vinculacao compativel', () => {
    expect(avaliarVinculacao(deferir(pedidoEmAnalise()), duimpBase).permitida).toBe(true);
  });
});

describe('solicitacoes (manual, item 8)', () => {
  it('prorrogacao so de LPCO deferido', () => {
    expect(solicitar(pedidoEmAnalise(), 'PRORROGACAO').erroTransicao).toMatch(/deferido/i);
    expect(solicitar(deferir(pedidoEmAnalise()), 'PRORROGACAO').solicitacoes).toHaveLength(1);
  });

  it('modelo nao retificavel recusa retificacao', () => {
    const ibama = registrarPedido(criarPedidoLPCO({
      modeloId: 'I-IBAMA-CTRL',
      dados: { ncm: '4407.11.00', produtoCatalogo: '5', cadastroTecnicoFederal: 'CTF-1', quantidade: 100, paisOrigem: 'CL' },
    }));

    expect(solicitar(ibama, 'RETIFICACAO').erroTransicao).toMatch(/não é retificável/i);
  });

  it('registra compatibilizacao', () => {
    const pedido = solicitar(deferir(pedidoEmAnalise()), 'COMPATIBILIZACAO', { justificativa: 'Versao retificada 2.1.' });
    expect(pedido.solicitacoes.at(-1).tipo).toBe('COMPATIBILIZACAO');
  });
});

describe('tratamento administrativo', () => {
  it('sem LPCO, remete ao Simulador de TA e ao Classif', () => {
    const resultado = avaliarTratamentoAdministrativo([]);
    expect(resultado.liberado).toBe(true);
    expect(resultado.observacoes.join(' ')).toMatch(/Classif/i);
  });

  it('modelo que impede desembaraco trava enquanto nao deferido', () => {
    expect(avaliarTratamentoAdministrativo([pedidoEmAnalise()]).liberado).toBe(false);
  });

  it('LPCO deferido libera, com observacao de vinculacao pendente', () => {
    const resultado = avaliarTratamentoAdministrativo([deferir(pedidoEmAnalise())]);
    expect(resultado.liberado).toBe(true);
    expect(resultado.observacoes.join(' ')).toMatch(/não vinculado/i);
  });

  it('ignora cancelado', () => {
    const cancelado = cancelar({ ...pedidoEmAnalise(), status: STATUS_LPCO.PARA_ANALISE });
    expect(avaliarTratamentoAdministrativo([cancelado]).liberado).toBe(true);
  });
});

describe('edicao pelo proprio importador (manual, item 2.5)', () => {
  it('permite nas situacoes listadas e recusa nas demais', () => {
    expect(podeSerEditadoPeloImportador(registrarPedido(pedidoMapa()))).toBe(true);
    expect(podeSerEditadoPeloImportador(pedidoMapa())).toBe(false);
    expect(podeSerEditadoPeloImportador(deferir(pedidoEmAnalise()))).toBe(false);
  });
});

describe('sugestao por NCM', () => {
  it('capitulo 8 sugere MAPA e ANVISA', () => {
    const orgaos = new Set(sugerirModelosPorNCM('0802.12.00', sugerirAnuentesPorNCM).map(m => m.orgaoId));
    expect(orgaos.has('mapa')).toBe(true);
    expect(orgaos.has('anvisa')).toBe(true);
  });

  it('NCM sem controle mapeado nao sugere nada', () => {
    expect(sugerirModelosPorNCM('7208.10.00', sugerirAnuentesPorNCM)).toHaveLength(0);
  });
});
