/**
 * Ciclo de vida do LPCO (Licenças, Permissões, Certificados e Outros documentos)
 * no Portal Único de Comércio Exterior.
 *
 * O que o módulo treina: o LPCO não é um formulário que se envia e esquece. Ele
 * tem máquina de estados, prazo, exigência do anuente, cumprimento de exigência
 * e vinculação à declaração. O erro que trava carga costuma estar aqui, não na
 * declaração.
 *
 * Escopo do conteúdo: fluxo e estados reproduzem a prática do despacho. Prazos
 * são estimativas de treino — o prazo real varia por órgão, por produto e por
 * fila. Citações legais marcadas com `conferir` precisam de confirmação da
 * redação vigente antes de uso em operação real.
 */

import { ORGAOS_ANUENTES, getOrgaoAnuente } from '../data/anuentes/orgaosAnuentes';

// ============================================================
// Estados
// ============================================================

export const STATUS_LPCO = Object.freeze({
  RASCUNHO: 'RASCUNHO',
  PARA_ANALISE: 'PARA_ANALISE',
  EM_ANALISE: 'EM_ANALISE',
  EXIGENCIA: 'EXIGENCIA',
  DEFERIDO: 'DEFERIDO',
  INDEFERIDO: 'INDEFERIDO',
  CANCELADO: 'CANCELADO',
});

export const STATUS_LPCO_INFO = Object.freeze({
  RASCUNHO: { label: 'Rascunho', badge: 'gov-badge-neutral', descricao: 'Pedido em preenchimento. Ainda não foi para o órgão.' },
  PARA_ANALISE: { label: 'Para análise', badge: 'gov-badge-info', descricao: 'Submetido ao anuente, aguardando distribuição interna.' },
  EM_ANALISE: { label: 'Em análise', badge: 'gov-badge-info', descricao: 'Analista do órgão está examinando o pedido.' },
  EXIGENCIA: { label: 'Em exigência', badge: 'gov-badge-warning', descricao: 'O órgão apontou pendência. O prazo corre contra o importador.' },
  DEFERIDO: { label: 'Deferido', badge: 'gov-badge-success', descricao: 'Anuência concedida. Pode ser vinculado à declaração.' },
  INDEFERIDO: { label: 'Indeferido', badge: 'gov-badge-danger', descricao: 'Pedido negado. Cabe novo pedido corrigido ou recurso.' },
  CANCELADO: { label: 'Cancelado', badge: 'gov-badge-neutral', descricao: 'Pedido cancelado pelo próprio requerente.' },
});

/**
 * Momento em que a anuência precisa estar concluída.
 *
 * A distinção é decisiva: anuência prévia ao embarque significa que embarcar
 * antes do deferimento já configura irregularidade, ainda que a carga chegue e
 * a licença saia depois.
 */
export const MOMENTOS_ANUENCIA = Object.freeze({
  PREVIA_EMBARQUE: {
    id: 'PREVIA_EMBARQUE',
    label: 'Anuência prévia ao embarque',
    descricao: 'O deferimento precisa ser anterior à data de embarque no exterior.',
    alerta:
      'Embarcar antes do deferimento sujeita a operação a licenciamento a posteriori e multa sobre o valor aduaneiro ' +
      '(Regulamento Aduaneiro, Decreto 6.759/2009 — confira a redação vigente e o percentual aplicável).',
    conferir: true,
  },
  ANTES_DESPACHO: {
    id: 'ANTES_DESPACHO',
    label: 'Anuência antes do despacho',
    descricao: 'Pode ser obtida com a carga já embarcada, mas antes do registro ou do desembaraço da declaração.',
    alerta: 'Corre em paralelo ao trânsito da carga. Atraso aqui consome free time e gera armazenagem.',
    conferir: false,
  },
});

// ============================================================
// Modelos de LPCO por órgão
// ============================================================

export const MODELOS_LPCO = Object.freeze([
  {
    id: 'I-MAPA-VEG',
    orgaoId: 'mapa',
    nome: 'Importação de produto de origem vegetal',
    operacao: 'Importação',
    momento: 'ANTES_DESPACHO',
    prazoEstimadoDias: 9,
    exigeInspecaoFisica: true,
    camposObrigatorios: ['ncm', 'mercadoria', 'nomeCientifico', 'paisOrigem', 'fabricante', 'peso'],
  },
  {
    id: 'I-MAPA-ANIMAL',
    orgaoId: 'mapa',
    nome: 'Importação de produto de origem animal',
    operacao: 'Importação',
    momento: 'PREVIA_EMBARQUE',
    prazoEstimadoDias: 12,
    exigeInspecaoFisica: true,
    camposObrigatorios: ['ncm', 'mercadoria', 'paisOrigem', 'fabricante', 'estabelecimentoHabilitado', 'peso'],
  },
  {
    id: 'I-ANVISA-ALIM',
    orgaoId: 'anvisa',
    nome: 'Importação de alimento e insumo alimentício',
    operacao: 'Importação',
    momento: 'ANTES_DESPACHO',
    prazoEstimadoDias: 5,
    exigeInspecaoFisica: false,
    camposObrigatorios: ['ncm', 'mercadoria', 'finalidade', 'categoriaRegulatoria', 'fabricante'],
  },
  {
    id: 'I-ANVISA-SAUDE',
    orgaoId: 'anvisa',
    nome: 'Importação de produto para saúde',
    operacao: 'Importação',
    momento: 'PREVIA_EMBARQUE',
    prazoEstimadoDias: 10,
    exigeInspecaoFisica: false,
    camposObrigatorios: ['ncm', 'mercadoria', 'finalidade', 'categoriaRegulatoria', 'registroAnvisa'],
  },
  {
    id: 'I-INMETRO-CERT',
    orgaoId: 'inmetro',
    nome: 'Importação de produto sob certificação compulsória',
    operacao: 'Importação',
    momento: 'PREVIA_EMBARQUE',
    prazoEstimadoDias: 7,
    exigeInspecaoFisica: false,
    camposObrigatorios: ['ncm', 'mercadoria', 'modelo', 'certificadoConformidade', 'fabricante'],
  },
  {
    id: 'I-IBAMA-CTRL',
    orgaoId: 'ibama',
    nome: 'Importação de produto sob controle ambiental',
    operacao: 'Importação',
    momento: 'PREVIA_EMBARQUE',
    prazoEstimadoDias: 15,
    exigeInspecaoFisica: false,
    camposObrigatorios: ['ncm', 'mercadoria', 'cadastroTecnicoFederal', 'quantidade', 'paisOrigem'],
  },
  {
    id: 'I-EXERCITO-PCE',
    orgaoId: 'exercito',
    nome: 'Importação de produto controlado pelo Exército',
    operacao: 'Importação',
    momento: 'PREVIA_EMBARQUE',
    prazoEstimadoDias: 20,
    exigeInspecaoFisica: false,
    camposObrigatorios: ['ncm', 'mercadoria', 'certificadoRegistro', 'quantidade', 'finalidade'],
  },
  {
    id: 'I-PF-QUIM',
    orgaoId: 'policia-federal',
    nome: 'Importação de produto químico controlado',
    operacao: 'Importação',
    momento: 'PREVIA_EMBARQUE',
    prazoEstimadoDias: 14,
    exigeInspecaoFisica: false,
    camposObrigatorios: ['ncm', 'mercadoria', 'licencaFuncionamento', 'quantidade', 'finalidade'],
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
  mercadoria: 'Descrição da mercadoria',
  nomeCientifico: 'Nome científico da espécie',
  paisOrigem: 'País de origem',
  fabricante: 'Fabricante / produtor',
  estabelecimentoHabilitado: 'Estabelecimento habilitado no país de origem',
  peso: 'Peso líquido',
  finalidade: 'Finalidade da importação',
  categoriaRegulatoria: 'Categoria regulatória',
  registroAnvisa: 'Número de registro ANVISA',
  modelo: 'Modelo do produto',
  certificadoConformidade: 'Certificado de conformidade (OCP)',
  cadastroTecnicoFederal: 'Cadastro Técnico Federal',
  quantidade: 'Quantidade',
  certificadoRegistro: 'Certificado de Registro no Exército',
  licencaFuncionamento: 'Licença de funcionamento da PF',
});

export function rotularCampo(campo) {
  return ROTULOS_CAMPO[campo] || campo;
}

// ============================================================
// Criação e numeração
// ============================================================

let lpcoCounter = 0;

export function gerarNumeroLPCO(orgaoSigla = 'LPCO', ano = new Date().getFullYear()) {
  lpcoCounter += 1;
  const sigla = String(orgaoSigla).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 8) || 'LPCO';
  return `${sigla}-${ano}-${String(lpcoCounter).padStart(5, '0')}`;
}

export function criarPedidoLPCO({ modeloId, dados = {}, requerente = '', cnpjRequerente = '' } = {}) {
  const modelo = getModeloLPCO(modeloId);
  if (!modelo) return null;

  const orgao = getOrgaoAnuente(modelo.orgaoId);

  return {
    numero: gerarNumeroLPCO(orgao?.sigla || 'LPCO'),
    modeloId: modelo.id,
    modeloNome: modelo.nome,
    orgaoId: modelo.orgaoId,
    orgaoSigla: orgao?.sigla || modelo.orgaoId,
    operacao: modelo.operacao,
    momento: modelo.momento,
    prazoEstimadoDias: modelo.prazoEstimadoDias,
    exigeInspecaoFisica: modelo.exigeInspecaoFisica,
    requerente,
    cnpjRequerente,
    dados: { ...dados },
    status: STATUS_LPCO.RASCUNHO,
    criadoEm: new Date().toISOString(),
    submetidoEm: null,
    concluidoEm: null,
    exigencias: [],
    historico: [
      { data: new Date().toISOString(), status: STATUS_LPCO.RASCUNHO, descricao: 'Pedido criado.' },
    ],
    declaracaoVinculada: null,
    motivoIndeferimento: null,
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
// Validação do pedido
// ============================================================

/**
 * Confere os campos que o órgão exige antes de aceitar o pedido.
 * É a checagem que evita o pedido voltar em exigência por algo trivial.
 */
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
// Exigências do anuente
// ============================================================

/**
 * Catálogo de exigências realistas por órgão. São as pendências que aparecem no
 * dia a dia, derivadas dos erros que efetivamente travam carga.
 */
export const CATALOGO_EXIGENCIAS = Object.freeze({
  mapa: [
    { id: 'mapa-nome-cientifico', texto: 'Certificado fitossanitário sem o nome científico da espécie. Apresentar certificado retificado pela autoridade de origem.', gravidade: 'alta', prazoDias: 10 },
    { id: 'mapa-data-bl', texto: 'Data do BL posterior à data do certificado fitossanitário além do limite aceito. Apresentar adendo ou certificado substitutivo.', gravidade: 'alta', prazoDias: 10 },
    { id: 'mapa-bl-multimodal', texto: 'Conhecimento apresentado é multimodal; a exigência é de conhecimento marítimo direto. Apresentar o BL correto.', gravidade: 'media', prazoDias: 5 },
    { id: 'mapa-peso-divergente', texto: 'Divergência de peso entre packing list, certificado e declaração. Conciliar os documentos.', gravidade: 'media', prazoDias: 5 },
    { id: 'mapa-apostilamento', texto: 'Certificado sem apostilamento ou legalização consular. Providenciar na origem.', gravidade: 'alta', prazoDias: 15 },
  ],
  anvisa: [
    { id: 'anvisa-finalidade', texto: 'Finalidade da importação declarada como consumo, mas o uso indicado é matéria-prima industrial. Corrigir a finalidade.', gravidade: 'media', prazoDias: 5 },
    { id: 'anvisa-categoria', texto: 'Produto padronizado enquadrado em categoria regulatória incorreta. Reenquadrar.', gravidade: 'media', prazoDias: 5 },
    { id: 'anvisa-lote-laudo', texto: 'Laudo microbiológico refere-se a lote diferente do embarcado. Apresentar laudo do lote correto.', gravidade: 'alta', prazoDias: 10 },
    { id: 'anvisa-darf', texto: 'Taxa de fiscalização sanitária não recolhida. Apresentar DARF pago.', gravidade: 'baixa', prazoDias: 3 },
  ],
  inmetro: [
    { id: 'inmetro-modelo', texto: 'Certificado de conformidade cobre modelo diferente do embarcado. Apresentar certificado do modelo correto.', gravidade: 'alta', prazoDias: 15 },
    { id: 'inmetro-registro', texto: 'Objeto não registrado no Inmetro. O registro é por modelo, não por família genérica.', gravidade: 'alta', prazoDias: 20 },
  ],
  ibama: [
    { id: 'ibama-ctf', texto: 'Cadastro Técnico Federal do importador vencido. Regularizar antes da análise.', gravidade: 'alta', prazoDias: 10 },
    { id: 'ibama-origem-legal', texto: 'Falta comprovação de origem legal do produto florestal.', gravidade: 'alta', prazoDias: 15 },
  ],
  exercito: [
    { id: 'exercito-cr', texto: 'Certificado de Registro não cobre o tipo de produto importado.', gravidade: 'alta', prazoDias: 20 },
  ],
  'policia-federal': [
    { id: 'pf-licenca', texto: 'Licença de funcionamento não vigente ou não cobre o produto declarado.', gravidade: 'alta', prazoDias: 15 },
  ],
});

export function listarExigenciasPossiveis(orgaoId) {
  return CATALOGO_EXIGENCIAS[orgaoId] || [];
}

// ============================================================
// Transições
// ============================================================

export function submeterPedido(pedido) {
  if (!pedido) return pedido;

  const { valido, pendencias } = validarPedido(pedido);
  if (!valido) {
    return { ...pedido, erroSubmissao: pendencias };
  }

  const submetido = registrarHistorico(
    { ...pedido, erroSubmissao: null, submetidoEm: new Date().toISOString() },
    STATUS_LPCO.PARA_ANALISE,
    `Pedido submetido ao ${pedido.orgaoSigla}.`,
  );

  return submetido;
}

export function iniciarAnalise(pedido) {
  if (!pedido) return pedido;
  return registrarHistorico(pedido, STATUS_LPCO.EM_ANALISE, `Pedido distribuído para análise no ${pedido.orgaoSigla}.`);
}

export function registrarExigencia(pedido, exigencia) {
  if (!pedido || !exigencia) return pedido;

  const nova = {
    id: exigencia.id || `exig-${pedido.exigencias.length + 1}`,
    texto: exigencia.texto,
    gravidade: exigencia.gravidade || 'media',
    prazoDias: exigencia.prazoDias || 10,
    abertaEm: new Date().toISOString(),
    cumpridaEm: null,
    respostaRequerente: null,
  };

  return registrarHistorico(
    { ...pedido, exigencias: [...pedido.exigencias, nova] },
    STATUS_LPCO.EXIGENCIA,
    `Exigência aberta pelo ${pedido.orgaoSigla}: ${nova.texto}`,
  );
}

export function cumprirExigencia(pedido, exigenciaId, resposta = '') {
  if (!pedido) return pedido;

  const exigencias = pedido.exigencias.map(exigencia =>
    exigencia.id === exigenciaId
      ? { ...exigencia, cumpridaEm: new Date().toISOString(), respostaRequerente: resposta }
      : exigencia,
  );

  const aindaAbertas = exigencias.some(exigencia => !exigencia.cumpridaEm);

  return registrarHistorico(
    { ...pedido, exigencias },
    aindaAbertas ? STATUS_LPCO.EXIGENCIA : STATUS_LPCO.EM_ANALISE,
    aindaAbertas
      ? 'Exigência respondida. Ainda há exigência pendente.'
      : 'Todas as exigências foram respondidas. Pedido retornou para análise.',
  );
}

export function deferir(pedido, { validadeDias = 90 } = {}) {
  if (!pedido) return pedido;

  if (pedido.exigencias.some(exigencia => !exigencia.cumpridaEm)) {
    return { ...pedido, erroTransicao: 'Não é possível deferir com exigência em aberto.' };
  }

  const validade = new Date();
  validade.setDate(validade.getDate() + validadeDias);

  return registrarHistorico(
    {
      ...pedido,
      erroTransicao: null,
      concluidoEm: new Date().toISOString(),
      validoAte: validade.toISOString().slice(0, 10),
    },
    STATUS_LPCO.DEFERIDO,
    `Anuência concedida pelo ${pedido.orgaoSigla}.`,
  );
}

export function indeferir(pedido, motivo = '') {
  if (!pedido) return pedido;
  return registrarHistorico(
    { ...pedido, concluidoEm: new Date().toISOString(), motivoIndeferimento: motivo },
    STATUS_LPCO.INDEFERIDO,
    `Pedido indeferido: ${motivo || 'sem motivo informado'}.`,
  );
}

export function cancelar(pedido, motivo = '') {
  if (!pedido) return pedido;
  return registrarHistorico(pedido, STATUS_LPCO.CANCELADO, `Pedido cancelado pelo requerente. ${motivo}`.trim());
}

export function vincularDeclaracao(pedido, numeroDeclaracao) {
  if (!pedido) return pedido;

  if (pedido.status !== STATUS_LPCO.DEFERIDO) {
    return { ...pedido, erroTransicao: 'Somente LPCO deferido pode ser vinculado à declaração.' };
  }

  return registrarHistorico(
    { ...pedido, erroTransicao: null, declaracaoVinculada: numeroDeclaracao },
    STATUS_LPCO.DEFERIDO,
    `LPCO vinculado à declaração ${numeroDeclaracao}.`,
  );
}

// ============================================================
// Leitura operacional
// ============================================================

export function contarExigenciasAbertas(pedido) {
  return (pedido?.exigencias || []).filter(exigencia => !exigencia.cumpridaEm).length;
}

export function estaConcluido(pedido) {
  return [STATUS_LPCO.DEFERIDO, STATUS_LPCO.INDEFERIDO, STATUS_LPCO.CANCELADO].includes(pedido?.status);
}

/**
 * Avalia se o conjunto de LPCOs libera o despacho.
 * Retorna impedimentos em linguagem operacional, do jeito que o despachante
 * precisa explicar ao importador.
 */
export function avaliarTratamentoAdministrativo(pedidos = []) {
  const relevantes = pedidos.filter(pedido => pedido.status !== STATUS_LPCO.CANCELADO);

  if (relevantes.length === 0) {
    return {
      liberado: true,
      impedimentos: [],
      observacoes: ['Nenhum LPCO exigido para esta operação. Confirme o tratamento administrativo da NCM no Portal Único.'],
    };
  }

  const impedimentos = [];
  const observacoes = [];

  relevantes.forEach(pedido => {
    if (pedido.status === STATUS_LPCO.INDEFERIDO) {
      impedimentos.push(`${pedido.numero} (${pedido.orgaoSigla}) indeferido: ${pedido.motivoIndeferimento || 'sem motivo informado'}.`);
      return;
    }

    if (pedido.status === STATUS_LPCO.EXIGENCIA) {
      const abertas = contarExigenciasAbertas(pedido);
      impedimentos.push(`${pedido.numero} (${pedido.orgaoSigla}) em exigência: ${abertas} pendência(s) a responder.`);
      return;
    }

    if (pedido.status !== STATUS_LPCO.DEFERIDO) {
      impedimentos.push(`${pedido.numero} (${pedido.orgaoSigla}) ainda não deferido (${STATUS_LPCO_INFO[pedido.status]?.label || pedido.status}).`);
      return;
    }

    if (!pedido.declaracaoVinculada) {
      observacoes.push(`${pedido.numero} deferido, mas ainda não vinculado à declaração.`);
    }
  });

  return { liberado: impedimentos.length === 0, impedimentos, observacoes };
}

/** Sugere modelos de LPCO a partir da NCM, usando o mapeamento por capítulo. */
export function sugerirModelosPorNCM(ncm, sugerirAnuentes) {
  const anuentes = typeof sugerirAnuentes === 'function' ? sugerirAnuentes(ncm) : [];
  return MODELOS_LPCO.filter(modelo => anuentes.includes(modelo.orgaoId));
}

export function listarOrgaos() {
  return ORGAOS_ANUENTES;
}

export default {
  STATUS_LPCO,
  STATUS_LPCO_INFO,
  MOMENTOS_ANUENCIA,
  MODELOS_LPCO,
  getModeloLPCO,
  listarModelosPorOrgao,
  rotularCampo,
  gerarNumeroLPCO,
  criarPedidoLPCO,
  validarPedido,
  CATALOGO_EXIGENCIAS,
  listarExigenciasPossiveis,
  submeterPedido,
  iniciarAnalise,
  registrarExigencia,
  cumprirExigencia,
  deferir,
  indeferir,
  cancelar,
  vincularDeclaracao,
  contarExigenciasAbertas,
  estaConcluido,
  avaliarTratamentoAdministrativo,
  sugerirModelosPorNCM,
  listarOrgaos,
};
