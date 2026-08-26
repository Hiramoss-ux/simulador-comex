/**
 * Ciclo de vida do LPCO (Licença, Permissão, Certificado ou Outro documento)
 * no Portal Único de Comércio Exterior.
 *
 * FONTE OFICIAL
 * Este motor reproduz o "Manual de Preenchimento do Módulo TA/LPCO — Visão
 * Importador", versão do manual de 23/07/2026, release Paraná (produção
 * 12/07/2026). As situações, as transições permitidas e os prazos abaixo vêm
 * do manual, não de inferência. Onde o manual delega a regra ao modelo
 * configurado pelo órgão anuente, o código expõe isso como propriedade do
 * modelo em vez de fixar um comportamento único.
 *
 * O manual informa existirem 18 situações disponíveis como filtro de consulta.
 * As nomeadas ao longo do texto estão em STATUS_LPCO; se aparecerem outras em
 * versões futuras, acrescente aqui em vez de aproximar por uma existente.
 */

import { ORGAOS_ANUENTES, getOrgaoAnuente } from '../data/anuentes/orgaosAnuentes';

export const FONTE_MANUAL = Object.freeze({
  titulo: 'Manual de Preenchimento do Módulo TA/LPCO — Visão Importador',
  versaoManual: '23/07/2026',
  release: 'Paraná (produção 12/07/2026, treinamento 16/06/2026)',
});

// ============================================================
// Situações do LPCO — nomenclatura do manual
// ============================================================

export const STATUS_LPCO = Object.freeze({
  RASCUNHO: 'RASCUNHO',
  AGUARDANDO_PAGAMENTO: 'AGUARDANDO_PAGAMENTO',
  PARA_ANALISE: 'PARA_ANALISE',
  EM_ANALISE: 'EM_ANALISE',
  EM_EXIGENCIA: 'EM_EXIGENCIA',
  RESPOSTA_EXIGENCIA: 'RESPOSTA_EXIGENCIA',
  EM_VERIFICACAO: 'EM_VERIFICACAO',
  EM_INSPECAO: 'EM_INSPECAO',
  DEFERIDO: 'DEFERIDO',
  INDEFERIDO: 'INDEFERIDO',
  RECURSO_INDEFERIMENTO: 'RECURSO_INDEFERIMENTO',
  CANCELADO: 'CANCELADO',
  VENCIDO: 'VENCIDO',
});

export const STATUS_LPCO_INFO = Object.freeze({
  RASCUNHO: {
    label: 'Rascunho',
    badge: 'gov-badge-neutral',
    descricao: 'Não é visível ao órgão anuente e não entra em análise. Só o CPF/CNPJ do importador é obrigatório para salvar.',
  },
  AGUARDANDO_PAGAMENTO: {
    label: 'Aguardando pagamento',
    badge: 'gov-badge-warning',
    descricao: 'Modelo exige taxa de anuência. Nada pode ser alterado no LPCO, exceto o cancelamento pelo próprio solicitante.',
  },
  PARA_ANALISE: {
    label: 'Para análise',
    badge: 'gov-badge-info',
    descricao: 'Registrado e enviado ao anuente. Não pode mais ser editado antes da análise.',
  },
  EM_ANALISE: {
    label: 'Em análise',
    badge: 'gov-badge-info',
    descricao: 'O órgão anuente está examinando o pedido.',
  },
  EM_EXIGENCIA: {
    label: 'Em exigência',
    badge: 'gov-badge-warning',
    descricao: 'O anuente apontou pendência e liberou campos para alteração. Cancelado automaticamente após 90 dias nesta situação.',
  },
  RESPOSTA_EXIGENCIA: {
    label: 'Resposta de exigência',
    badge: 'gov-badge-info',
    descricao: 'Exigência respondida. O sistema não permite mais retificações até nova manifestação do anuente.',
  },
  EM_VERIFICACAO: {
    label: 'Em verificação',
    badge: 'gov-badge-info',
    descricao: 'Verificação conduzida pelo órgão anuente.',
  },
  EM_INSPECAO: {
    label: 'Em inspeção',
    badge: 'gov-badge-warning',
    descricao: 'Inspeção física ou documental pelo anuente, nos modelos passíveis de inspeção.',
  },
  DEFERIDO: {
    label: 'Deferido',
    badge: 'gov-badge-success',
    descricao: 'Anuência concedida, com início e fim de vigência. Pode ser vinculado à Duimp.',
  },
  INDEFERIDO: {
    label: 'Indeferido',
    badge: 'gov-badge-danger',
    descricao: 'Pedido negado. Cabe recurso quando o modelo do anuente permitir.',
  },
  RECURSO_INDEFERIMENTO: {
    label: 'Recurso de indeferimento',
    badge: 'gov-badge-warning',
    descricao: 'Recurso apresentado. Só é possível inserir justificativa; nenhum campo do LPCO fica editável.',
  },
  CANCELADO: {
    label: 'Cancelado',
    badge: 'gov-badge-neutral',
    descricao: 'Cancelado pelo importador ou automaticamente pelo sistema após 90 dias em exigência.',
  },
  VENCIDO: {
    label: 'Vencido',
    badge: 'gov-badge-neutral',
    descricao: 'Deferido, não vinculado a Duimp, com a vigência da cota ou do documento encerrada.',
  },
});

/** Manual, item 6.7: situações em que o importador pode cancelar o LPCO. */
export const STATUS_CANCELAVEIS_PELO_IMPORTADOR = Object.freeze([
  STATUS_LPCO.PARA_ANALISE,
  STATUS_LPCO.EM_ANALISE,
  STATUS_LPCO.EM_EXIGENCIA,
  STATUS_LPCO.RESPOSTA_EXIGENCIA,
]);

/** Manual, item 2.5: situações em que o importador pode abrir exigência para si mesmo. */
export const STATUS_EDITAVEIS_PELO_IMPORTADOR = Object.freeze([
  STATUS_LPCO.PARA_ANALISE,
  STATUS_LPCO.EM_ANALISE,
  STATUS_LPCO.RESPOSTA_EXIGENCIA,
  STATUS_LPCO.EM_VERIFICACAO,
  STATUS_LPCO.EM_INSPECAO,
]);

/** Manual, item 6.4: rotina diária cancela LPCO parado em exigência. */
export const PRAZO_CANCELAMENTO_AUTOMATICO_DIAS = 90;

/** Manual, item 2.4: limite de rascunhos por CPF/CNPJ. */
export const LIMITE_RASCUNHOS = 100;

/** Manual, item 2.3: limite de documentos anexados ao LPCO. */
export const LIMITE_ANEXOS = 40;

// ============================================================
// Metadados do modelo — aba "Informações Gerais" do manual
// ============================================================

/**
 * Propriedades que o anuente configura em cada modelo e que o Portal exibe na
 * aba "Informações Gerais". São elas que definem o comportamento do LPCO, e
 * por isso ficam no modelo, não no código.
 */
export const RETIFICAVEL = Object.freeze({
  SEMPRE: 'SEMPRE',
  NUNCA: 'NUNCA',
  ATE_DESEMBARACO: 'ATE_DESEMBARACO',
});

export const MODELOS_LPCO = Object.freeze([
  {
    id: 'I-MAPA-VEG',
    orgaoId: 'mapa',
    nome: 'Importação de produto de origem vegetal',
    operacao: 'Importação',
    numeroTA: 'I1435',
    previoAoEmbarque: false,
    impedeDesembaraco: true,
    passivelInspecao: true,
    requerTaxa: false,
    requerCatalogo: true,
    retificavel: RETIFICAVEL.ATE_DESEMBARACO,
    validoParaMaisDeUmaDuimp: false,
    permiteCnpjRaiz: false,
    validadePadraoDias: 90,
    prazoEstimadoDias: 9,
    camposObrigatorios: ['ncm', 'produtoCatalogo', 'fabricante', 'paisOrigem', 'paisAquisicao', 'quantidade'],
  },
  {
    id: 'I-MAPA-ANIMAL',
    orgaoId: 'mapa',
    nome: 'Importação de produto de origem animal',
    operacao: 'Importação',
    numeroTA: 'I1435',
    previoAoEmbarque: true,
    impedeDesembaraco: true,
    passivelInspecao: true,
    requerTaxa: false,
    requerCatalogo: true,
    retificavel: RETIFICAVEL.ATE_DESEMBARACO,
    validoParaMaisDeUmaDuimp: false,
    permiteCnpjRaiz: false,
    validadePadraoDias: 90,
    prazoEstimadoDias: 12,
    camposObrigatorios: ['ncm', 'produtoCatalogo', 'fabricante', 'estabelecimentoHabilitado', 'paisOrigem', 'quantidade'],
  },
  {
    id: 'I-ANVISA-ALIM',
    orgaoId: 'anvisa',
    nome: 'Importação de alimento e insumo alimentício',
    operacao: 'Importação',
    numeroTA: 'I1201',
    previoAoEmbarque: false,
    impedeDesembaraco: true,
    passivelInspecao: true,
    requerTaxa: true,
    requerCatalogo: true,
    retificavel: RETIFICAVEL.ATE_DESEMBARACO,
    validoParaMaisDeUmaDuimp: false,
    permiteCnpjRaiz: false,
    validadePadraoDias: 90,
    prazoEstimadoDias: 5,
    camposObrigatorios: ['ncm', 'produtoCatalogo', 'fabricante', 'finalidade', 'categoriaRegulatoria'],
  },
  {
    id: 'I-ANVISA-SAUDE',
    orgaoId: 'anvisa',
    nome: 'Importação de produto para saúde',
    operacao: 'Importação',
    numeroTA: 'I1202',
    previoAoEmbarque: true,
    impedeDesembaraco: true,
    passivelInspecao: false,
    requerTaxa: true,
    requerCatalogo: true,
    retificavel: RETIFICAVEL.ATE_DESEMBARACO,
    validoParaMaisDeUmaDuimp: false,
    permiteCnpjRaiz: false,
    validadePadraoDias: 180,
    prazoEstimadoDias: 10,
    camposObrigatorios: ['ncm', 'produtoCatalogo', 'registroAnvisa', 'finalidade', 'categoriaRegulatoria'],
  },
  {
    id: 'I-INMETRO-CERT',
    orgaoId: 'inmetro',
    nome: 'Certificado para produto sob certificação compulsória',
    operacao: 'Importação',
    numeroTA: 'I1394',
    previoAoEmbarque: true,
    impedeDesembaraco: true,
    passivelInspecao: false,
    requerTaxa: false,
    requerCatalogo: true,
    retificavel: RETIFICAVEL.SEMPRE,
    validoParaMaisDeUmaDuimp: true,
    permiteCnpjRaiz: true,
    validadePadraoDias: 365,
    prazoEstimadoDias: 7,
    camposObrigatorios: ['ncm', 'produtoCatalogo', 'fabricante', 'certificadoConformidade', 'paisAquisicao'],
  },
  {
    id: 'I-IBAMA-CTRL',
    orgaoId: 'ibama',
    nome: 'Autorização de importação sob controle ambiental',
    operacao: 'Importação',
    numeroTA: 'I1502',
    previoAoEmbarque: true,
    impedeDesembaraco: true,
    passivelInspecao: true,
    requerTaxa: true,
    requerCatalogo: true,
    retificavel: RETIFICAVEL.NUNCA,
    validoParaMaisDeUmaDuimp: false,
    permiteCnpjRaiz: false,
    validadePadraoDias: 180,
    prazoEstimadoDias: 15,
    camposObrigatorios: ['ncm', 'produtoCatalogo', 'cadastroTecnicoFederal', 'quantidade', 'paisOrigem'],
  },
  {
    id: 'I-EXERCITO-PCE',
    orgaoId: 'exercito',
    nome: 'Autorização de importação de produto controlado',
    operacao: 'Importação',
    numeroTA: 'I1601',
    previoAoEmbarque: true,
    impedeDesembaraco: true,
    passivelInspecao: true,
    requerTaxa: true,
    requerCatalogo: true,
    retificavel: RETIFICAVEL.NUNCA,
    validoParaMaisDeUmaDuimp: false,
    permiteCnpjRaiz: false,
    validadePadraoDias: 180,
    prazoEstimadoDias: 20,
    camposObrigatorios: ['ncm', 'produtoCatalogo', 'certificadoRegistro', 'quantidade', 'finalidade'],
  },
  {
    id: 'I-PF-QUIM',
    orgaoId: 'policia-federal',
    nome: 'Autorização de importação de produto químico controlado',
    operacao: 'Importação',
    numeroTA: 'I1701',
    previoAoEmbarque: true,
    impedeDesembaraco: true,
    passivelInspecao: false,
    requerTaxa: false,
    requerCatalogo: true,
    retificavel: RETIFICAVEL.ATE_DESEMBARACO,
    validoParaMaisDeUmaDuimp: false,
    permiteCnpjRaiz: false,
    validadePadraoDias: 180,
    prazoEstimadoDias: 14,
    camposObrigatorios: ['ncm', 'produtoCatalogo', 'licencaFuncionamento', 'quantidade', 'finalidade'],
  },
]);

export function getModeloLPCO(id) {
  return MODELOS_LPCO.find(modelo => modelo.id === id) || null;
}

export function listarModelosPorOrgao(orgaoId) {
  return MODELOS_LPCO.filter(modelo => modelo.orgaoId === orgaoId);
}

const ROTULOS_CAMPO = Object.freeze({
  ncm: 'NCM',
  produtoCatalogo: 'Código do produto no Catálogo',
  fabricante: 'Fabricante / produtor',
  paisOrigem: 'País de origem',
  paisAquisicao: 'País de aquisição',
  quantidade: 'Quantidade na unidade de medida',
  estabelecimentoHabilitado: 'Estabelecimento habilitado no exterior',
  finalidade: 'Finalidade da importação',
  categoriaRegulatoria: 'Categoria regulatória',
  registroAnvisa: 'Número de registro ANVISA',
  certificadoConformidade: 'Certificado de conformidade (OCP)',
  cadastroTecnicoFederal: 'Cadastro Técnico Federal',
  certificadoRegistro: 'Certificado de Registro no Exército',
  licencaFuncionamento: 'Licença de funcionamento da PF',
});

export function rotularCampo(campo) {
  return ROTULOS_CAMPO[campo] || campo;
}

// ============================================================
// Numeração — manual, itens 2.1 e 2.4
// ============================================================

let lpcoCounter = 0;
let rascunhoCounter = 0;

/** LPCO registrado: letra I (importação) + ano com 2 dígitos + 8 dígitos. */
export function gerarNumeroLPCO(ano = new Date().getFullYear()) {
  lpcoCounter += 1;
  return `I${String(ano).slice(-2)}${String(lpcoCounter).padStart(8, '0')}`;
}

/** Rascunho: letra R + ano com 2 dígitos + 8 dígitos. */
export function gerarNumeroRascunho(ano = new Date().getFullYear()) {
  rascunhoCounter += 1;
  return `R${String(ano).slice(-2)}${String(rascunhoCounter).padStart(8, '0')}`;
}

export function validarNumeroLPCO(numero) {
  return /^[IE]\d{10}$/.test(String(numero || '').trim());
}

export function criarPedidoLPCO({ modeloId, dados = {}, requerente = '', cnpjRequerente = '' } = {}) {
  const modelo = getModeloLPCO(modeloId);
  if (!modelo) return null;

  const orgao = getOrgaoAnuente(modelo.orgaoId);
  const agora = new Date().toISOString();

  return {
    numero: gerarNumeroRascunho(),
    numeroRegistrado: null,
    modeloId: modelo.id,
    modeloNome: modelo.nome,
    numeroTA: modelo.numeroTA,
    orgaoId: modelo.orgaoId,
    orgaoSigla: orgao?.sigla || modelo.orgaoId,
    operacao: modelo.operacao,
    previoAoEmbarque: modelo.previoAoEmbarque,
    impedeDesembaraco: modelo.impedeDesembaraco,
    passivelInspecao: modelo.passivelInspecao,
    requerTaxa: modelo.requerTaxa,
    retificavel: modelo.retificavel,
    validadePadraoDias: modelo.validadePadraoDias,
    prazoEstimadoDias: modelo.prazoEstimadoDias,
    requerente,
    cnpjRequerente,
    dados: { ...dados },
    status: STATUS_LPCO.RASCUNHO,
    criadoEm: agora,
    registradoEm: null,
    inicioVigencia: null,
    fimVigencia: null,
    exigencias: [],
    solicitacoes: [],
    duimpsVinculadas: [],
    canalAnuente: null,
    motivoIndeferimento: null,
    historico: [{ data: agora, status: STATUS_LPCO.RASCUNHO, descricao: 'Rascunho criado.' }],
  };
}

function registrarHistorico(pedido, status, descricao) {
  return {
    ...pedido,
    status,
    historico: [...pedido.historico, { data: new Date().toISOString(), status, descricao }],
  };
}

// ============================================================
// Validação
// ============================================================

export function validarPedido(pedido) {
  const modelo = getModeloLPCO(pedido?.modeloId);
  if (!modelo) return { valido: false, pendencias: ['Modelo de LPCO não encontrado.'] };

  const pendencias = modelo.camposObrigatorios
    .filter(campo => {
      const valor = pedido?.dados?.[campo];
      return valor === undefined || valor === null || String(valor).trim() === '';
    })
    .map(campo => `${rotularCampo(campo)} não preenchido.`);

  return { valido: pendencias.length === 0, pendencias };
}

// ============================================================
// Exigências reais por órgão
// ============================================================

export const CATALOGO_EXIGENCIAS = Object.freeze({
  mapa: [
    { id: 'mapa-nome-cientifico', texto: 'Certificado fitossanitário sem o nome científico da espécie. Apresentar certificado retificado pela autoridade de origem.', gravidade: 'alta' },
    { id: 'mapa-data-bl', texto: 'Data do BL posterior à data do certificado fitossanitário além do limite aceito. Apresentar adendo ou certificado substitutivo.', gravidade: 'alta' },
    { id: 'mapa-bl-multimodal', texto: 'Conhecimento apresentado é multimodal; a exigência é de conhecimento marítimo direto.', gravidade: 'media' },
    { id: 'mapa-peso-divergente', texto: 'Divergência de peso entre packing list, certificado e declaração. Conciliar os documentos.', gravidade: 'media' },
    { id: 'mapa-apostilamento', texto: 'Certificado sem apostilamento ou legalização consular. Providenciar na origem.', gravidade: 'alta' },
  ],
  anvisa: [
    { id: 'anvisa-finalidade', texto: 'Finalidade da importação declarada como consumo, mas o uso indicado é matéria-prima industrial. Corrigir a finalidade.', gravidade: 'media' },
    { id: 'anvisa-categoria', texto: 'Produto padronizado enquadrado em categoria regulatória incorreta. Reenquadrar.', gravidade: 'media' },
    { id: 'anvisa-lote-laudo', texto: 'Laudo microbiológico refere-se a lote diferente do embarcado. Apresentar laudo do lote correto.', gravidade: 'alta' },
    { id: 'anvisa-taxa', texto: 'Taxa de fiscalização sanitária não recolhida. Apresentar comprovante.', gravidade: 'baixa' },
  ],
  inmetro: [
    { id: 'inmetro-modelo', texto: 'Certificado de conformidade cobre modelo diferente do embarcado.', gravidade: 'alta' },
    { id: 'inmetro-registro', texto: 'Objeto não registrado no Inmetro. O registro é por modelo, não por família genérica.', gravidade: 'alta' },
  ],
  ibama: [
    { id: 'ibama-ctf', texto: 'Cadastro Técnico Federal do importador vencido. Regularizar antes da análise.', gravidade: 'alta' },
    { id: 'ibama-origem-legal', texto: 'Falta comprovação de origem legal do produto florestal.', gravidade: 'alta' },
  ],
  exercito: [
    { id: 'exercito-cr', texto: 'Certificado de Registro não cobre o tipo de produto importado.', gravidade: 'alta' },
  ],
  'policia-federal': [
    { id: 'pf-licenca', texto: 'Licença de funcionamento não vigente ou não cobre o produto declarado.', gravidade: 'alta' },
  ],
});

export function listarExigenciasPossiveis(orgaoId) {
  return CATALOGO_EXIGENCIAS[orgaoId] || [];
}

// ============================================================
// Transições — cada uma citando a regra do manual
// ============================================================

/**
 * Registro do pedido. Manual, item 2.2: após "Registrar", o LPCO é gravado,
 * ganha número e passa a "Para análise" — ou a "Aguardando pagamento", quando
 * o modelo exige taxa de anuência (item 6.2).
 */
export function registrarPedido(pedido) {
  if (!pedido) return pedido;
  if (pedido.status !== STATUS_LPCO.RASCUNHO) {
    return { ...pedido, erroTransicao: 'Somente rascunho pode ser registrado.' };
  }

  const { valido, pendencias } = validarPedido(pedido);
  if (!valido) {
    return { ...pedido, erroSubmissao: pendencias };
  }

  const numero = gerarNumeroLPCO();
  const proximoStatus = pedido.requerTaxa ? STATUS_LPCO.AGUARDANDO_PAGAMENTO : STATUS_LPCO.PARA_ANALISE;

  return registrarHistorico(
    {
      ...pedido,
      numero,
      numeroRegistrado: numero,
      erroSubmissao: null,
      erroTransicao: null,
      registradoEm: new Date().toISOString(),
    },
    proximoStatus,
    pedido.requerTaxa
      ? `LPCO ${numero} registrado. Modelo exige taxa de anuência: aguardando pagamento.`
      : `LPCO ${numero} registrado e enviado ao ${pedido.orgaoSigla}.`,
  );
}

/**
 * Manual, item 6.2: recebida a taxa pelo órgão ou processada pelo PCCE, o
 * pedido passa a "Para análise".
 */
export function confirmarPagamentoTaxa(pedido) {
  if (!pedido) return pedido;
  if (pedido.status !== STATUS_LPCO.AGUARDANDO_PAGAMENTO) {
    return { ...pedido, erroTransicao: 'Só há pagamento pendente na situação "Aguardando pagamento".' };
  }
  return registrarHistorico(
    { ...pedido, erroTransicao: null },
    STATUS_LPCO.PARA_ANALISE,
    'Taxa de anuência confirmada pelo PCCE. Pedido liberado para análise.',
  );
}

export function iniciarAnalise(pedido) {
  if (!pedido) return pedido;
  if (pedido.status !== STATUS_LPCO.PARA_ANALISE) {
    return { ...pedido, erroTransicao: 'Só entra em análise quem está "Para análise".' };
  }
  return registrarHistorico(
    { ...pedido, erroTransicao: null },
    STATUS_LPCO.EM_ANALISE,
    `Pedido distribuído para análise no ${pedido.orgaoSigla}.`,
  );
}

export function registrarExigencia(pedido, exigencia) {
  if (!pedido || !exigencia) return pedido;

  const nova = {
    id: exigencia.id || `exig-${pedido.exigencias.length + 1}`,
    texto: exigencia.texto,
    gravidade: exigencia.gravidade || 'media',
    abertaEm: new Date().toISOString(),
    respondidaEm: null,
    resposta: null,
  };

  return registrarHistorico(
    { ...pedido, exigencias: [...pedido.exigencias, nova] },
    STATUS_LPCO.EM_EXIGENCIA,
    `Exigência aberta pelo ${pedido.orgaoSigla}: ${nova.texto}`,
  );
}

/**
 * Manual, item 6.4: ao confirmar a resposta, o sistema não permite mais
 * retificações até nova manifestação do anuente, e a situação passa a
 * "Resposta de exigência" — não volta direto para "Em análise".
 */
export function responderExigencia(pedido, exigenciaId, resposta = '') {
  if (!pedido) return pedido;
  if (pedido.status !== STATUS_LPCO.EM_EXIGENCIA) {
    return { ...pedido, erroTransicao: 'Só é possível responder quando o LPCO está em exigência.' };
  }

  const exigencias = pedido.exigencias.map(item =>
    item.id === exigenciaId
      ? { ...item, respondidaEm: new Date().toISOString(), resposta }
      : item,
  );

  return registrarHistorico(
    { ...pedido, exigencias, erroTransicao: null },
    STATUS_LPCO.RESPOSTA_EXIGENCIA,
    'Resposta de exigência confirmada. O LPCO fica bloqueado para retificação até nova manifestação do anuente.',
  );
}

/** Manual, item 6.4: rotina diária cancela LPCO parado 90 dias em exigência. */
export function aplicarCancelamentoAutomatico(pedido, referencia = new Date()) {
  if (!pedido || pedido.status !== STATUS_LPCO.EM_EXIGENCIA) return pedido;

  const aberta = pedido.exigencias.filter(item => !item.respondidaEm).sort((a, b) => a.abertaEm.localeCompare(b.abertaEm))[0];
  if (!aberta) return pedido;

  const dias = Math.floor((referencia.getTime() - new Date(aberta.abertaEm).getTime()) / 86400000);
  if (dias <= PRAZO_CANCELAMENTO_AUTOMATICO_DIAS) return pedido;

  return registrarHistorico(
    pedido,
    STATUS_LPCO.CANCELADO,
    `Cancelado automaticamente pelo sistema: ${dias} dias na situação "Em exigência" (limite de ${PRAZO_CANCELAMENTO_AUTOMATICO_DIAS}).`,
  );
}

export function iniciarInspecao(pedido) {
  if (!pedido) return pedido;
  if (!pedido.passivelInspecao) {
    return { ...pedido, erroTransicao: 'Este modelo de LPCO não é passível de inspeção.' };
  }
  return registrarHistorico({ ...pedido, erroTransicao: null }, STATUS_LPCO.EM_INSPECAO, 'LPCO encaminhado para inspeção do anuente.');
}

/**
 * Manual, item 11: nos modelos passíveis de inspeção o anuente atribui canal
 * próprio (verde, amarelo ou vermelho), que NÃO se confunde com a
 * parametrização da RFB na Duimp.
 */
export function atribuirCanalAnuente(pedido, canal) {
  if (!pedido) return pedido;
  if (!['VERDE', 'AMARELO', 'VERMELHO'].includes(canal)) return pedido;
  return registrarHistorico(
    { ...pedido, canalAnuente: canal },
    pedido.status,
    `Canal do anuente atribuído: ${canal}. Não se relaciona com a parametrização da RFB.`,
  );
}

/**
 * Manual, item 6.5: a data de início nunca é anterior ao deferimento, mas pode
 * ser posterior; o fim de vigência depende do modelo e pode ser alterado pelo
 * servidor no momento do deferimento.
 */
export function deferir(pedido, { validadeDias, inicioVigencia } = {}) {
  if (!pedido) return pedido;

  const situacoesQueDeferem = [
    STATUS_LPCO.EM_ANALISE,
    STATUS_LPCO.RESPOSTA_EXIGENCIA,
    STATUS_LPCO.EM_VERIFICACAO,
    STATUS_LPCO.EM_INSPECAO,
    STATUS_LPCO.RECURSO_INDEFERIMENTO,
  ];

  if (!situacoesQueDeferem.includes(pedido.status)) {
    return { ...pedido, erroTransicao: `Não é possível deferir a partir da situação "${STATUS_LPCO_INFO[pedido.status]?.label || pedido.status}".` };
  }

  if (pedido.exigencias.some(item => !item.respondidaEm)) {
    return { ...pedido, erroTransicao: 'Não é possível deferir com exigência sem resposta.' };
  }

  const inicio = inicioVigencia ? new Date(inicioVigencia) : new Date();
  const dias = Number.isFinite(validadeDias) ? validadeDias : pedido.validadePadraoDias;
  const fim = new Date(inicio);
  fim.setDate(fim.getDate() + dias);

  return registrarHistorico(
    {
      ...pedido,
      erroTransicao: null,
      inicioVigencia: inicio.toISOString().slice(0, 10),
      fimVigencia: fim.toISOString().slice(0, 10),
    },
    STATUS_LPCO.DEFERIDO,
    `Anuência concedida pelo ${pedido.orgaoSigla}, vigente por ${dias} dias.`,
  );
}

export function indeferir(pedido, motivo = '') {
  if (!pedido) return pedido;
  return registrarHistorico(
    { ...pedido, motivoIndeferimento: motivo },
    STATUS_LPCO.INDEFERIDO,
    `Pedido indeferido: ${motivo || 'sem motivo informado'}.`,
  );
}

/** Manual, item 6.6: no recurso só cabe justificativa; nenhum campo fica editável. */
export function interporRecurso(pedido, justificativa = '') {
  if (!pedido) return pedido;
  if (pedido.status !== STATUS_LPCO.INDEFERIDO) {
    return { ...pedido, erroTransicao: 'Só cabe recurso contra LPCO indeferido.' };
  }
  return registrarHistorico(
    { ...pedido, erroTransicao: null },
    STATUS_LPCO.RECURSO_INDEFERIMENTO,
    `Recurso de indeferimento apresentado. ${justificativa}`.trim(),
  );
}

/** Manual, item 6.7: cancelável apenas nas quatro situações listadas. */
export function cancelar(pedido, motivo = '') {
  if (!pedido) return pedido;

  if (!STATUS_CANCELAVEIS_PELO_IMPORTADOR.includes(pedido.status)) {
    return {
      ...pedido,
      erroTransicao: `LPCO na situação "${STATUS_LPCO_INFO[pedido.status]?.label || pedido.status}" não pode ser cancelado pelo importador.`,
    };
  }

  return registrarHistorico(
    { ...pedido, erroTransicao: null },
    STATUS_LPCO.CANCELADO,
    `Cancelado pelo importador. ${motivo}`.trim(),
  );
}

// ============================================================
// Vinculação à Duimp — manual, item 7
// ============================================================

/**
 * Manual, item 7: o LPCO precisa estar DEFERIDO e compatível. O número e a
 * versão do produto informados na Duimp devem ser os mesmos do LPCO; se
 * divergirem, o sistema não permite a vinculação. Também são conferidos os
 * campos comuns (país de aquisição, por exemplo) e o saldo autorizado.
 */
export function avaliarVinculacao(pedido, duimp = {}) {
  const impedimentos = [];

  if (!pedido) return { permitida: false, impedimentos: ['LPCO inexistente.'] };

  if (pedido.status !== STATUS_LPCO.DEFERIDO) {
    impedimentos.push(`LPCO precisa estar deferido; está "${STATUS_LPCO_INFO[pedido.status]?.label || pedido.status}".`);
  }

  if (pedido.fimVigencia && duimp.dataRegistro && duimp.dataRegistro > pedido.fimVigencia) {
    impedimentos.push(`LPCO fora de vigência: válido até ${pedido.fimVigencia}.`);
  }

  if (duimp.produtoCodigo && pedido.dados.produtoCatalogo && duimp.produtoCodigo !== pedido.dados.produtoCatalogo) {
    impedimentos.push(`Código do produto divergente: LPCO ${pedido.dados.produtoCatalogo}, Duimp ${duimp.produtoCodigo}.`);
  }

  if (duimp.produtoVersao && pedido.dados.produtoVersao && duimp.produtoVersao !== pedido.dados.produtoVersao) {
    impedimentos.push(
      `Versão do produto divergente: LPCO versão ${pedido.dados.produtoVersao}, Duimp versão ${duimp.produtoVersao}. ` +
      'Use solicitação de compatibilização em vez de gerar nova versão do produto.',
    );
  }

  if (duimp.paisAquisicao && pedido.dados.paisAquisicao && duimp.paisAquisicao !== pedido.dados.paisAquisicao) {
    impedimentos.push('Campos da Duimp incompatíveis com o LPCO: País de aquisição.');
  }

  if (Number.isFinite(duimp.quantidade) && Number.isFinite(Number(pedido.dados.quantidade))) {
    const consumido = pedido.duimpsVinculadas.reduce((soma, item) => soma + (item.quantidade || 0), 0);
    const saldo = Number(pedido.dados.quantidade) - consumido;
    if (duimp.quantidade > saldo) {
      impedimentos.push(`O LPCO informado não possui saldo. Saldo restante: ${saldo}.`);
    }
  }

  return { permitida: impedimentos.length === 0, impedimentos };
}

export function vincularDuimp(pedido, duimp = {}) {
  if (!pedido) return pedido;

  const { permitida, impedimentos } = avaliarVinculacao(pedido, duimp);
  if (!permitida) {
    return { ...pedido, erroTransicao: impedimentos.join(' ') };
  }

  return registrarHistorico(
    {
      ...pedido,
      erroTransicao: null,
      duimpsVinculadas: [...pedido.duimpsVinculadas, { ...duimp, vinculadaEm: new Date().toISOString() }],
    },
    pedido.status,
    `LPCO vinculado à Duimp ${duimp.numero || '(sem número)'}.`,
  );
}

// ============================================================
// Solicitações — manual, item 8
// ============================================================

export const TIPOS_SOLICITACAO = Object.freeze({
  PRORROGACAO: {
    id: 'PRORROGACAO',
    label: 'Prorrogação',
    regra: 'Somente de LPCO deferido e antes do fim de vigência. Analisada pelo mesmo anuente que deferiu.',
  },
  RETIFICACAO: {
    id: 'RETIFICACAO',
    label: 'Retificação',
    regra: 'Depende do modelo permitir. Se a Duimp vinculada for desembaraçada, retificações pendentes são canceladas — salvo modelos retificáveis após o desembaraço.',
  },
  COMPATIBILIZACAO: {
    id: 'COMPATIBILIZACAO',
    label: 'Compatibilização',
    regra: 'Tipo de retificação que inclui no LPCO uma versão retificada de produto, para vincular a uma Duimp já registrada.',
  },
});

export function solicitar(pedido, tipo, { justificativa = '', novaVigencia = null } = {}) {
  if (!pedido) return pedido;
  const definicao = TIPOS_SOLICITACAO[tipo];
  if (!definicao) return pedido;

  if (tipo === 'PRORROGACAO') {
    if (pedido.status !== STATUS_LPCO.DEFERIDO) {
      return { ...pedido, erroTransicao: 'Prorrogação só pode ser solicitada de LPCO deferido.' };
    }
    const hoje = new Date().toISOString().slice(0, 10);
    if (pedido.fimVigencia && pedido.fimVigencia < hoje) {
      return { ...pedido, erroTransicao: 'Prorrogação deve ser solicitada antes do fim de vigência.' };
    }
  }

  if (tipo === 'RETIFICACAO' && pedido.retificavel === RETIFICAVEL.NUNCA) {
    return { ...pedido, erroTransicao: 'Este modelo de LPCO não é retificável.' };
  }

  const solicitacao = {
    tipo: definicao.id,
    label: definicao.label,
    justificativa,
    novaVigencia,
    situacao: 'PARA_ANALISE',
    criadaEm: new Date().toISOString(),
  };

  return registrarHistorico(
    { ...pedido, erroTransicao: null, solicitacoes: [...pedido.solicitacoes, solicitacao] },
    pedido.status,
    `Solicitação de ${definicao.label.toLowerCase()} enviada ao ${pedido.orgaoSigla}.`,
  );
}

// ============================================================
// Leitura operacional
// ============================================================

export function contarExigenciasAbertas(pedido) {
  return (pedido?.exigencias || []).filter(item => !item.respondidaEm).length;
}

export function estaConcluido(pedido) {
  return [STATUS_LPCO.DEFERIDO, STATUS_LPCO.INDEFERIDO, STATUS_LPCO.CANCELADO, STATUS_LPCO.VENCIDO].includes(pedido?.status);
}

export function podeSerEditadoPeloImportador(pedido) {
  return STATUS_EDITAVEIS_PELO_IMPORTADOR.includes(pedido?.status);
}

/**
 * Avalia se o conjunto de LPCO libera o despacho.
 *
 * Manual: um modelo pode ou não impedir o desembaraço. Pendência em modelo que
 * não impede é observação, não bloqueio.
 */
export function avaliarTratamentoAdministrativo(pedidos = []) {
  const relevantes = pedidos.filter(pedido => pedido.status !== STATUS_LPCO.CANCELADO);

  if (relevantes.length === 0) {
    return {
      liberado: true,
      impedimentos: [],
      observacoes: ['Nenhum LPCO exigido. Confirme o tratamento administrativo da NCM no Simulador de TA ou no módulo Classif.'],
    };
  }

  const impedimentos = [];
  const observacoes = [];

  relevantes.forEach(pedido => {
    const identificacao = `${pedido.numero} (${pedido.orgaoSigla})`;

    if (pedido.status === STATUS_LPCO.DEFERIDO) {
      if (pedido.duimpsVinculadas.length === 0) {
        observacoes.push(`${identificacao} deferido, mas ainda não vinculado a Duimp.`);
      }
      return;
    }

    const descricao = STATUS_LPCO_INFO[pedido.status]?.label || pedido.status;

    if (pedido.impedeDesembaraco) {
      impedimentos.push(`${identificacao} em "${descricao}" — modelo impede o desembaraço.`);
    } else {
      observacoes.push(`${identificacao} em "${descricao}" — pendência não impeditiva do desembaraço.`);
    }
  });

  return { liberado: impedimentos.length === 0, impedimentos, observacoes };
}

export function sugerirModelosPorNCM(ncm, sugerirAnuentes) {
  const anuentes = typeof sugerirAnuentes === 'function' ? sugerirAnuentes(ncm) : [];
  return MODELOS_LPCO.filter(modelo => anuentes.includes(modelo.orgaoId));
}

export function listarOrgaos() {
  return ORGAOS_ANUENTES;
}

export default {
  FONTE_MANUAL,
  STATUS_LPCO,
  STATUS_LPCO_INFO,
  STATUS_CANCELAVEIS_PELO_IMPORTADOR,
  STATUS_EDITAVEIS_PELO_IMPORTADOR,
  PRAZO_CANCELAMENTO_AUTOMATICO_DIAS,
  LIMITE_RASCUNHOS,
  LIMITE_ANEXOS,
  RETIFICAVEL,
  MODELOS_LPCO,
  getModeloLPCO,
  listarModelosPorOrgao,
  rotularCampo,
  gerarNumeroLPCO,
  gerarNumeroRascunho,
  validarNumeroLPCO,
  criarPedidoLPCO,
  validarPedido,
  CATALOGO_EXIGENCIAS,
  listarExigenciasPossiveis,
  registrarPedido,
  confirmarPagamentoTaxa,
  iniciarAnalise,
  registrarExigencia,
  responderExigencia,
  aplicarCancelamentoAutomatico,
  iniciarInspecao,
  atribuirCanalAnuente,
  deferir,
  indeferir,
  interporRecurso,
  cancelar,
  avaliarVinculacao,
  vincularDuimp,
  TIPOS_SOLICITACAO,
  solicitar,
  contarExigenciasAbertas,
  estaConcluido,
  podeSerEditadoPeloImportador,
  avaliarTratamentoAdministrativo,
  sugerirModelosPorNCM,
  listarOrgaos,
};
