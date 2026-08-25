/**
 * Motor de controle de carga marítima na importação (Siscomex Carga / Mercante).
 *
 * Cobre a cadeia que o despachante acompanha antes e depois do registro da
 * declaração: escala e manifesto, CE Mercante, desconsolidação master/house,
 * AFRMM e TUM, presença de carga, bloqueios e entrega.
 *
 * Escopo do conteúdo:
 * - Estrutura de numeração, estados e gates operacionais reproduzem o fluxo
 *   praticado no despacho de importação marítima.
 * - Alíquotas de AFRMM trazem a citação legal e um marcador `conferir` quando a
 *   redação vigente precisa ser confirmada antes de uso em operação real.
 *   Este é material de treino, não fonte oficial.
 */

// ============================================================
// AFRMM — Adicional ao Frete para Renovação da Marinha Mercante
// ============================================================

export const AFRMM_AVISO =
  'As alíquotas do AFRMM foram alteradas pela Lei 14.301/2022 (BR do Mar). ' +
  'Confirme a redação vigente do art. 6º da Lei 10.893/2004 antes de aplicar em operação real.';

export const TIPOS_NAVEGACAO = Object.freeze({
  LONGO_CURSO: {
    id: 'LONGO_CURSO',
    label: 'Longo curso',
    descricao: 'Transporte entre porto brasileiro e porto estrangeiro. É o caso da importação típica.',
    aliquota: 0.08,
    fonte: 'Lei 10.893/2004, art. 6º, I (redação da Lei 14.301/2022)',
    conferir: false,
  },
  CABOTAGEM: {
    id: 'CABOTAGEM',
    label: 'Cabotagem',
    descricao: 'Transporte entre portos brasileiros.',
    aliquota: 0.08,
    fonte: 'Lei 10.893/2004, art. 6º, II (redação da Lei 14.301/2022)',
    conferir: false,
  },
  FLUVIAL_LACUSTRE: {
    id: 'FLUVIAL_LACUSTRE',
    label: 'Fluvial e lacustre (granéis líquidos — Norte e Nordeste)',
    descricao: 'Navegação interior no transporte de granéis líquidos nas regiões Norte e Nordeste.',
    aliquota: 0.4,
    fonte: 'Lei 10.893/2004, art. 6º, III',
    conferir: true,
  },
});

/** Taxa de Utilização do Mercante, devida por CE emitido. */
export const TUM_VALOR = 20;

/**
 * Hipóteses de não incidência, isenção ou suspensão mais cobradas no dia a dia.
 * A lista é de estudo: a fundamentação completa está nos arts. 14 a 17 da
 * Lei 10.893/2004 e nas normas de cada regime.
 */
export const HIPOTESES_DESONERACAO = Object.freeze([
  { id: 'transito', label: 'Trânsito aduaneiro', detalhe: 'Carga que apenas transita pelo território nacional, sem nacionalização.' },
  { id: 'drawback', label: 'Drawback suspensão', detalhe: 'Insumo importado para industrialização de produto a exportar.' },
  { id: 'zfm', label: 'Zona Franca de Manaus e Áreas de Livre Comércio', detalhe: 'Destino incentivado, com controle da SUFRAMA.' },
  { id: 'papel', label: 'Papel para livros, jornais e periódicos', detalhe: 'Imunidade constitucional aplicada também ao adicional.' },
  { id: 'doacao', label: 'Bens doados e ajuda humanitária', detalhe: 'Exige comprovação da natureza da remessa.' },
]);

function arredondar(valor) {
  return Math.round((Number(valor) || 0) * 100) / 100;
}

/**
 * Calcula AFRMM e TUM sobre a remuneração do transporte aquaviário.
 *
 * A base é o frete efetivamente contratado somado às despesas portuárias que
 * compõem a remuneração do transporte — não o valor da mercadoria.
 */
export function calcularAFRMM({
  freteBase = 0,
  despesasPortuarias = 0,
  tipoNavegacao = 'LONGO_CURSO',
  desoneracao = null,
  quantidadeCEs = 1,
} = {}) {
  const navegacao = TIPOS_NAVEGACAO[tipoNavegacao] || TIPOS_NAVEGACAO.LONGO_CURSO;
  const base = arredondar(Number(freteBase || 0) + Number(despesasPortuarias || 0));

  const hipotese = desoneracao
    ? HIPOTESES_DESONERACAO.find(item => item.id === desoneracao) || null
    : null;

  const afrmm = hipotese ? 0 : arredondar(base * navegacao.aliquota);
  const tum = arredondar(TUM_VALOR * Math.max(1, Number(quantidadeCEs) || 1));

  return {
    base,
    aliquota: navegacao.aliquota,
    navegacao,
    desoneracao: hipotese,
    afrmm,
    tum,
    total: arredondar(afrmm + tum),
    conferirAliquota: navegacao.conferir,
  };
}

// ============================================================
// CE Mercante
// ============================================================

export const TIPOS_CE = Object.freeze({
  MASTER: {
    id: 'MASTER',
    label: 'CE Master',
    descricao: 'Emitido pelo armador em favor do consolidador (NVOCC) ou diretamente do importador quando não há consolidação.',
  },
  HOUSE: {
    id: 'HOUSE',
    label: 'CE House',
    descricao: 'Emitido pelo consolidador em favor do importador. É o CE que o despachante vincula à declaração.',
  },
  GENERICO: {
    id: 'GENERICO',
    label: 'CE Genérico',
    descricao: 'Agrupa cargas de um mesmo manifesto antes da individualização por conhecimento.',
  },
});

let ceCounter = 0;

/** Número de CE Mercante: 15 dígitos, no padrão usado pelo sistema Mercante. */
export function gerarNumeroCE(ano = new Date().getFullYear()) {
  ceCounter += 1;
  const prefixoAno = String(ano).slice(-2); // 2 dígitos
  const sequencial = String(ceCounter % 1000000).padStart(6, '0'); // 6 dígitos
  const sufixo = String(Date.now() % 10000000).padStart(7, '0'); // 7 dígitos
  return `${prefixoAno}${sequencial}${sufixo}`;
}

export function validarNumeroCE(numero) {
  return /^\d{15}$/.test(String(numero || '').replace(/\D/g, ''));
}

export const STATUS_CE = Object.freeze({
  MANIFESTADO: 'MANIFESTADO',
  DESCONSOLIDADO: 'DESCONSOLIDADO',
  AGUARDANDO_ATRACACAO: 'AGUARDANDO_ATRACACAO',
  PRESENCA_REGISTRADA: 'PRESENCA_REGISTRADA',
  ENTREGUE: 'ENTREGUE',
});

export function criarCE({
  numero,
  tipo = 'HOUSE',
  masterNumero = null,
  manifesto = '',
  escala = '',
  navio = '',
  portoOrigem = '',
  portoDestino = '',
  consignatario = '',
  cnpjConsignatario = '',
  mercadoria = '',
  pesoBruto = 0,
  volumes = 0,
  freteBase = 0,
  despesasPortuarias = 0,
  tipoNavegacao = 'LONGO_CURSO',
  desoneracao = null,
  dataEmissao = new Date().toISOString().slice(0, 10),
} = {}) {
  const ce = {
    numero: numero || gerarNumeroCE(),
    tipo,
    masterNumero: tipo === 'HOUSE' ? masterNumero : null,
    manifesto,
    escala,
    navio,
    portoOrigem,
    portoDestino,
    consignatario,
    cnpjConsignatario,
    mercadoria,
    pesoBruto: Number(pesoBruto) || 0,
    volumes: Number(volumes) || 0,
    freteBase: Number(freteBase) || 0,
    despesasPortuarias: Number(despesasPortuarias) || 0,
    tipoNavegacao,
    desoneracao,
    dataEmissao,
    status: STATUS_CE.MANIFESTADO,
    afrmmPago: false,
    presencaCarga: null,
    bloqueios: [],
    houseCEs: [],
    retificacoes: [],
    declaracaoVinculada: null,
  };

  ce.custos = calcularAFRMM({
    freteBase: ce.freteBase,
    despesasPortuarias: ce.despesasPortuarias,
    tipoNavegacao: ce.tipoNavegacao,
    desoneracao: ce.desoneracao,
  });

  return ce;
}

// ============================================================
// Bloqueios
// ============================================================

export const TIPOS_BLOQUEIO = Object.freeze({
  AFRMM: {
    id: 'AFRMM',
    label: 'Bloqueio Marinha Mercante (AFRMM)',
    origem: 'Sistema Mercante',
    comoResolver: 'Recolher AFRMM e TUM. A baixa é automática após a compensação do pagamento.',
    impedeEntrega: true,
    impedeDesembaraco: false,
  },
  RECEITA: {
    id: 'RECEITA',
    label: 'Bloqueio da Receita Federal',
    origem: 'RFB',
    comoResolver: 'Depende do motivo: exigência fiscal, seleção para verificação ou pendência cadastral do importador.',
    impedeEntrega: true,
    impedeDesembaraco: true,
  },
  ANUENTE: {
    id: 'ANUENTE',
    label: 'Bloqueio de órgão anuente',
    origem: 'MAPA, ANVISA, IBAMA e demais anuentes',
    comoResolver: 'Concluir a anuência do LPCO correspondente ou cumprir a exigência do órgão.',
    impedeEntrega: true,
    impedeDesembaraco: true,
  },
  DEPOSITARIO: {
    id: 'DEPOSITARIO',
    label: 'Bloqueio do depositário',
    origem: 'Recinto alfandegado',
    comoResolver: 'Quitar armazenagem, capatazia e demais serviços do recinto.',
    impedeEntrega: true,
    impedeDesembaraco: false,
  },
  JUDICIAL: {
    id: 'JUDICIAL',
    label: 'Bloqueio judicial',
    origem: 'Poder Judiciário',
    comoResolver: 'Somente por decisão judicial que determine a liberação.',
    impedeEntrega: true,
    impedeDesembaraco: true,
  },
});

export function aplicarBloqueio(ce, tipoBloqueio, motivo = '') {
  const tipo = TIPOS_BLOQUEIO[tipoBloqueio];
  if (!ce || !tipo) return ce;
  if (ce.bloqueios.some(bloqueio => bloqueio.tipo === tipo.id)) return ce;

  return {
    ...ce,
    bloqueios: [
      ...ce.bloqueios,
      {
        tipo: tipo.id,
        label: tipo.label,
        motivo: motivo || tipo.comoResolver,
        aplicadoEm: new Date().toISOString(),
      },
    ],
  };
}

export function removerBloqueio(ce, tipoBloqueio) {
  if (!ce) return ce;
  return { ...ce, bloqueios: ce.bloqueios.filter(bloqueio => bloqueio.tipo !== tipoBloqueio) };
}

// ============================================================
// AFRMM, presença de carga e desconsolidação
// ============================================================

export function registrarPagamentoAFRMM(ce) {
  if (!ce) return ce;
  const pago = { ...ce, afrmmPago: true };
  return removerBloqueio(pago, TIPOS_BLOQUEIO.AFRMM.id);
}

export function desconsolidar(masterCE, houseCEs = []) {
  if (!masterCE) return masterCE;

  const vinculados = houseCEs.map(house => ({
    ...house,
    tipo: TIPOS_CE.HOUSE.id,
    masterNumero: masterCE.numero,
  }));

  return {
    ...masterCE,
    status: STATUS_CE.DESCONSOLIDADO,
    houseCEs: [...masterCE.houseCEs, ...vinculados.map(house => house.numero)],
  };
}

/**
 * Presença de carga: ato do depositário que informa a recepção física no
 * recinto alfandegado. Sem ela a declaração não é parametrizada.
 */
export function registrarPresencaCarga(ce, { recinto = '', pesoAferido = 0, volumesAferidos = 0, data = new Date().toISOString() } = {}) {
  if (!ce) return ce;

  const divergenciaPeso = Number(pesoAferido) > 0 && Math.abs(Number(pesoAferido) - ce.pesoBruto) > ce.pesoBruto * 0.02;
  const divergenciaVolumes = Number(volumesAferidos) > 0 && Number(volumesAferidos) !== ce.volumes;

  return {
    ...ce,
    status: STATUS_CE.PRESENCA_REGISTRADA,
    presencaCarga: {
      recinto,
      pesoAferido: Number(pesoAferido) || ce.pesoBruto,
      volumesAferidos: Number(volumesAferidos) || ce.volumes,
      data,
      divergenciaPeso,
      divergenciaVolumes,
    },
  };
}

export function retificarCE(ce, campo, valorAnterior, valorNovo, justificativa = '') {
  if (!ce) return ce;
  return {
    ...ce,
    [campo]: valorNovo,
    retificacoes: [
      ...ce.retificacoes,
      { campo, valorAnterior, valorNovo, justificativa, data: new Date().toISOString() },
    ],
  };
}

// ============================================================
// Gates operacionais
// ============================================================

/**
 * A declaração só é parametrizada com presença de carga registrada.
 * Retorna os impedimentos em linguagem operacional, não apenas um booleano.
 */
export function avaliarProntidaoParaDeclaracao(ce) {
  const impedimentos = [];

  if (!ce) {
    return { pronto: false, impedimentos: ['Nenhum CE Mercante vinculado à operação.'] };
  }

  if (!ce.presencaCarga) {
    impedimentos.push('Presença de carga não registrada pelo depositário. Sem ela a declaração não é parametrizada.');
  }

  if (ce.tipo === TIPOS_CE.MASTER.id && ce.houseCEs.length > 0) {
    impedimentos.push('CE master com houses vinculados: a declaração se vincula ao CE house do importador, não ao master.');
  }

  ce.bloqueios
    .filter(bloqueio => TIPOS_BLOQUEIO[bloqueio.tipo]?.impedeDesembaraco)
    .forEach(bloqueio => impedimentos.push(`${bloqueio.label}: ${bloqueio.motivo}`));

  return { pronto: impedimentos.length === 0, impedimentos };
}

/**
 * Entrega da carga pelo depositário. Exige desembaraço, AFRMM quitado e
 * ausência de bloqueio de qualquer origem.
 */
export function avaliarProntidaoParaEntrega(ce, { desembaracada = false } = {}) {
  const impedimentos = [];

  if (!ce) {
    return { pronto: false, impedimentos: ['Nenhum CE Mercante vinculado à operação.'] };
  }

  if (!desembaracada) {
    impedimentos.push('Declaração ainda não desembaraçada.');
  }

  if (!ce.presencaCarga) {
    impedimentos.push('Presença de carga não registrada.');
  }

  if (!ce.afrmmPago && !ce.custos?.desoneracao) {
    impedimentos.push('AFRMM e TUM não recolhidos.');
  }

  ce.bloqueios
    .filter(bloqueio => TIPOS_BLOQUEIO[bloqueio.tipo]?.impedeEntrega)
    .forEach(bloqueio => impedimentos.push(`${bloqueio.label}: ${bloqueio.motivo}`));

  return { pronto: impedimentos.length === 0, impedimentos };
}

export function entregarCarga(ce) {
  if (!ce) return ce;
  return { ...ce, status: STATUS_CE.ENTREGUE };
}

/** Etapas da cadeia de carga, para a trilha visual do módulo. */
export function descreverEtapasCarga(ce) {
  const temPresenca = Boolean(ce?.presencaCarga);
  const afrmmOk = Boolean(ce?.afrmmPago) || Boolean(ce?.custos?.desoneracao);

  return [
    {
      id: 'manifesto',
      label: 'Manifesto e CE emitido',
      concluida: Boolean(ce?.numero),
      detalhe: 'Agência marítima informa escala e manifesto; o armador emite o CE.',
    },
    {
      id: 'desconsolidacao',
      label: 'Desconsolidação',
      concluida: ce?.tipo === TIPOS_CE.HOUSE.id || (ce?.houseCEs?.length ?? 0) > 0,
      detalhe: 'O consolidador individualiza a carga em CE house por importador.',
    },
    {
      id: 'afrmm',
      label: 'AFRMM e TUM',
      concluida: afrmmOk,
      detalhe: 'Recolhimento no Mercante. Em aberto, gera bloqueio que impede a entrega.',
    },
    {
      id: 'presenca',
      label: 'Presença de carga',
      concluida: temPresenca,
      detalhe: 'Depositário confirma a recepção física. Pré-requisito da parametrização.',
    },
    {
      id: 'entrega',
      label: 'Entrega da carga',
      concluida: ce?.status === STATUS_CE.ENTREGUE,
      detalhe: 'Liberada após desembaraço, AFRMM quitado e nenhum bloqueio ativo.',
    },
  ];
}

export default {
  AFRMM_AVISO,
  TIPOS_NAVEGACAO,
  TUM_VALOR,
  HIPOTESES_DESONERACAO,
  calcularAFRMM,
  TIPOS_CE,
  STATUS_CE,
  gerarNumeroCE,
  validarNumeroCE,
  criarCE,
  TIPOS_BLOQUEIO,
  aplicarBloqueio,
  removerBloqueio,
  registrarPagamentoAFRMM,
  desconsolidar,
  registrarPresencaCarga,
  retificarCE,
  avaliarProntidaoParaDeclaracao,
  avaliarProntidaoParaEntrega,
  entregarCarga,
  descreverEtapasCarga,
};
