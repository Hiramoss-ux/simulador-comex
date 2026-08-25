/**
 * Cadeia do despacho de importação: junta o trilho da carga (Siscarga) com o
 * trilho administrativo (LPCO) e com a declaração (DUIMP).
 *
 * Existe porque a pergunta que define um despachante em entrevista não é
 * "como preencher a DUIMP", e sim "o que impede o registro, o desembaraço e a
 * entrega — e em que ordem". Cada módulo isolado responde um pedaço; esta
 * função responde a cadeia inteira a partir do estado real da operação.
 */

import { avaliarProntidaoParaDeclaracao, avaliarProntidaoParaEntrega } from './siscargaService';
import { STATUS_LPCO, avaliarTratamentoAdministrativo } from './lpcoService';

export const SITUACAO = Object.freeze({
  OK: 'ok',
  PENDENTE: 'pendente',
  NAO_APLICAVEL: 'nao_aplicavel',
});

function etapa(id, label, situacao, detalhe, bloqueia = null) {
  return { id, label, situacao, detalhe, bloqueia };
}

/**
 * Monta a cadeia na ordem em que ela acontece no despacho marítimo.
 *
 * `ce` é o CE Mercante da operação, `lpcos` os pedidos de anuência e
 * `duimp` a declaração já registrada, quando houver.
 */
export function avaliarCadeiaDespacho({ ce = null, lpcos = [], duimp = null, desembaracada = false } = {}) {
  const pedidos = Array.isArray(lpcos) ? lpcos : [];
  const tratamento = avaliarTratamentoAdministrativo(pedidos);
  const prontidaoDeclaracao = avaliarProntidaoParaDeclaracao(ce);
  const prontidaoEntrega = avaliarProntidaoParaEntrega(ce, { desembaracada });

  const temLpco = pedidos.some(pedido => pedido.status !== STATUS_LPCO.CANCELADO);
  const afrmmOk = Boolean(ce?.afrmmPago) || Boolean(ce?.custos?.desoneracao);

  const etapas = [
    etapa(
      'ce',
      'Carga manifestada com CE Mercante',
      ce ? SITUACAO.OK : SITUACAO.PENDENTE,
      ce
        ? `CE ${ce.numero} vinculado à operação.`
        : 'Sem CE Mercante não há carga controlada para vincular à declaração.',
      'registro',
    ),
    etapa(
      'afrmm',
      'AFRMM e TUM recolhidos',
      !ce ? SITUACAO.PENDENTE : afrmmOk ? SITUACAO.OK : SITUACAO.PENDENTE,
      ce?.custos?.desoneracao
        ? `Desonerado: ${ce.custos.desoneracao.label}. A TUM continua devida.`
        : afrmmOk
          ? 'Recolhimento confirmado no Mercante.'
          : 'Em aberto gera bloqueio da Marinha Mercante. Não impede o desembaraço, impede a entrega.',
      'entrega',
    ),
    etapa(
      'presenca',
      'Presença de carga registrada',
      ce?.presencaCarga ? SITUACAO.OK : SITUACAO.PENDENTE,
      ce?.presencaCarga
        ? `Registrada pelo depositário em ${ce.presencaCarga.recinto || 'recinto alfandegado'}.`
        : 'Ato do depositário. Sem ela a declaração não é parametrizada — não sai canal.',
      'parametrizacao',
    ),
    etapa(
      'lpco',
      'Tratamento administrativo concluído',
      !temLpco ? SITUACAO.NAO_APLICAVEL : tratamento.liberado ? SITUACAO.OK : SITUACAO.PENDENTE,
      !temLpco
        ? 'Nenhum LPCO exigido. Confirme o tratamento administrativo da NCM no Portal Único.'
        : tratamento.liberado
          ? 'Anuências deferidas.'
          : tratamento.impedimentos.join(' '),
      'desembaraco',
    ),
    etapa(
      'registro',
      'DUIMP registrada',
      duimp ? SITUACAO.OK : SITUACAO.PENDENTE,
      duimp ? `Declaração ${duimp.numero} registrada.` : 'Declaração ainda não registrada.',
      'parametrizacao',
    ),
    etapa(
      'canal',
      'Parametrização (canal)',
      duimp?.canal ? SITUACAO.OK : SITUACAO.PENDENTE,
      duimp?.canal ? `Canal ${duimp.canal}.` : 'O canal só é atribuído após o registro, com presença de carga.',
      'desembaraco',
    ),
    etapa(
      'desembaraco',
      'Desembaraço aduaneiro',
      desembaracada ? SITUACAO.OK : SITUACAO.PENDENTE,
      desembaracada ? 'Declaração desembaraçada.' : 'Depende do canal, das exigências fiscais e das anuências.',
      'entrega',
    ),
    etapa(
      'entrega',
      'Entrega da carga',
      prontidaoEntrega.pronto ? SITUACAO.OK : SITUACAO.PENDENTE,
      prontidaoEntrega.pronto
        ? 'Liberada para retirada no recinto.'
        : prontidaoEntrega.impedimentos.join(' '),
      null,
    ),
  ];

  const pendentes = etapas.filter(item => item.situacao === SITUACAO.PENDENTE);
  const concluidas = etapas.filter(item => item.situacao === SITUACAO.OK);

  return {
    etapas,
    concluidas: concluidas.length,
    total: etapas.filter(item => item.situacao !== SITUACAO.NAO_APLICAVEL).length,
    podeRegistrar: prontidaoDeclaracao.pronto,
    impedimentosRegistro: prontidaoDeclaracao.impedimentos,
    podeDesembaracar: tratamento.liberado,
    impedimentosDesembaraco: tratamento.impedimentos,
    podeEntregar: prontidaoEntrega.pronto,
    impedimentosEntrega: prontidaoEntrega.impedimentos,
    proximaPendencia: pendentes[0] || null,
  };
}

export default { SITUACAO, avaliarCadeiaDespacho };
