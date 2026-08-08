/**
 * Orgaos anuentes do comercio exterior brasileiro: escopo, documentos exigidos
 * e os erros que efetivamente travam carga.
 *
 * Procedencia do conteudo:
 * - MAPA e ANVISA: exigencias, fluxo de conferencia e erros comuns observados em
 *   operacoes reais de importacao de alimentos (extrato de DUIMP com exame
 *   documental e inspecao fisica, RIF do Vigiagro, LPCO, recusa de BL multimodal,
 *   divergencia entre data do BL e do certificado fitossanitario).
 * - INMETRO, IBAMA, Exercito, ANP e Policia Federal: escopo regulatorio geral,
 *   sem operacao propria de referencia. Tratar como base de estudo e conferir a
 *   exigencia vigente no Portal Unico antes de aplicar em operacao real.
 */

export const ORGAOS_ANUENTES = [
  {
    id: 'mapa',
    sigla: 'MAPA',
    nome: 'Ministerio da Agricultura e Pecuaria',
    baseReal: true,
    escopo: 'Produtos de origem vegetal e animal, bebidas, racoes, insumos agropecuarios e material de propagacao.',
    quandoExige:
      'Praticamente toda importacao de alimento in natura ou processado de origem vegetal/animal. A anuencia corre em paralelo ao despacho e pode condicionar o desembaraco.',
    sistema: 'LPCO no Portal Unico, com fiscalizacao operacional pelo Vigiagro na unidade de entrada.',
    documentos: [
      { id: 'fitossanitario', nome: 'Certificado Fitossanitario', obrigatorio: true, atencao: 'Emitido pela autoridade do pais exportador. Costuma exigir legalizacao/apostilamento.' },
      { id: 'nome-cientifico', nome: 'Nome cientifico declarado', obrigatorio: true, atencao: 'A ausencia do nome cientifico no certificado e motivo de devolucao.' },
      { id: 'certificado-origem', nome: 'Certificado de Origem', obrigatorio: false, atencao: 'Necessario para tratamento tarifario preferencial.' },
      { id: 'laudo-praguicidas', nome: 'Analise de residuos de agrotoxicos e metais pesados', obrigatorio: true, atencao: 'Exigido na conferencia de produto alimenticio.' },
      { id: 'fumigacao', nome: 'Certificado de fumigacao', obrigatorio: false, atencao: 'Quando exigido, precisa ter ocorrido antes do embarque: nao ha correcao posterior.' },
      { id: 'rotulagem', nome: 'Rotulagem e re-etiquetagem', obrigatorio: false, atencao: 'Pode ser determinada no recinto, com custo de mao de obra e tempo.' },
    ],
    fluxoConferencia: [
      'Registro do LPCO e vinculacao a declaracao',
      'Recepcao dos documentos instrutivos',
      'Distribuicao para equipe de conferencia de produtos vegetais',
      'Solicitacao do RIF (Requisicao de Inspecao Fisica) quando ha inspecao',
      'Conferencia fisica no recinto pelo AFFA',
      'Conclusao do RIF e anuencia',
    ],
    errosComuns: [
      'Data do BL posterior a data do certificado fitossanitario alem do limite aceito: obriga adendo ou substituicao do certificado.',
      'BL multimodal recusado quando a exigencia e de conhecimento maritimo direto.',
      'Certificado sem apostilamento ou sem nome cientifico da especie.',
      'Divergencia de peso ou de lote entre packing list, certificado e declaracao.',
    ],
    impactoPrazo:
      'A fila do anuente e o principal consumidor de free time. Em operacao real observada, foram 9 dias entre registro e desembaraco, quase todos aguardando inspecao e redistribuicao interna do RIF.',
  },
  {
    id: 'anvisa',
    sigla: 'ANVISA',
    nome: 'Agencia Nacional de Vigilancia Sanitaria',
    baseReal: true,
    escopo: 'Alimentos, medicamentos, cosmeticos, saneantes, produtos para saude e insumos correlatos.',
    quandoExige:
      'Alimentos destinados ao consumo humano e insumos para industria de alimentacao. Em parte dos casos a anuencia e dispensada e concluida automaticamente.',
    sistema: 'LPCO no Portal Unico, com peticionamento e recolhimento de taxa por DARF.',
    documentos: [
      { id: 'lpco-anvisa', nome: 'LPCO Anvisa deferido', obrigatorio: true, atencao: 'Categoria regulatoria e finalidade da importacao precisam bater com o uso real do produto.' },
      { id: 'darf-taxa', nome: 'DARF da taxa de fiscalizacao', obrigatorio: true, atencao: 'Sem o pagamento, o processo nao anda.' },
      { id: 'laudo-microbiologico', nome: 'Analise microbiologica', obrigatorio: true, atencao: 'Do lote embarcado, nao generica do fornecedor.' },
      { id: 'laudo-microscopico', nome: 'Analise microscopica', obrigatorio: false, atencao: 'Detecta materia estranha: criterio classico de rechaco.' },
      { id: 'alergenicos', nome: 'Certificado de alergenicos', obrigatorio: false, atencao: 'Necessario para rotulagem correta no mercado interno.' },
      { id: 'fluxograma', nome: 'Fluxograma do processo produtivo', obrigatorio: false, atencao: 'Exigido em registro e em produto padronizado.' },
    ],
    fluxoConferencia: [
      'Peticionamento do LPCO com categoria regulatoria e finalidade',
      'Pagamento da taxa via DARF',
      'Analise documental',
      'Deferimento, exigencia ou dispensa automatica',
    ],
    errosComuns: [
      'Finalidade da importacao declarada como consumo quando o uso e materia-prima industrial, ou o inverso.',
      'Produto padronizado classificado na categoria errada.',
      'Laudo de lote diferente do lote efetivamente embarcado.',
    ],
    impactoPrazo: 'Quando dispensada, conclui automaticamente. Quando exige analise, corre em paralelo ao MAPA e o desembaraco espera o mais lento dos dois.',
  },
  {
    id: 'inmetro',
    sigla: 'INMETRO',
    nome: 'Instituto Nacional de Metrologia, Qualidade e Tecnologia',
    baseReal: false,
    escopo: 'Produtos sujeitos a certificacao compulsoria: brinquedos, equipamentos eletricos, EPI, pneus, capacetes, entre outros.',
    quandoExige: 'Quando a NCM e o produto estao em programa de avaliacao da conformidade compulsoria.',
    sistema: 'LPCO no Portal Unico, vinculado a certificado emitido por Organismo de Certificacao acreditado.',
    documentos: [
      { id: 'certificado-conformidade', nome: 'Certificado de Conformidade', obrigatorio: true, atencao: 'Emitido por OCP acreditado; precisa cobrir exatamente o modelo importado.' },
      { id: 'registro-objeto', nome: 'Registro do objeto no Inmetro', obrigatorio: true, atencao: 'O registro e por modelo, nao por familia generica.' },
      { id: 'selo-identificacao', nome: 'Selo de identificacao da conformidade', obrigatorio: true, atencao: 'Ausencia do selo impede comercializacao mesmo apos nacionalizar.' },
    ],
    fluxoConferencia: [
      'Verificar se a NCM esta em certificacao compulsoria',
      'Obter certificacao junto a OCP acreditado antes do embarque',
      'Registrar LPCO vinculado ao certificado',
      'Anuencia e liberacao',
    ],
    errosComuns: [
      'Descobrir a exigencia de certificacao com a carga ja embarcada: certificar depois e caro e demorado.',
      'Certificado que cobre modelo diferente do embarcado.',
    ],
    impactoPrazo: 'A certificacao e trabalho de pre-embarque. Deixar para o despacho costuma significar carga parada por semanas.',
  },
  {
    id: 'ibama',
    sigla: 'IBAMA',
    nome: 'Instituto Brasileiro do Meio Ambiente e dos Recursos Naturais Renovaveis',
    baseReal: false,
    escopo: 'Produtos controlados por razao ambiental: madeira, fauna e flora, substancias que destroem a camada de ozonio, residuos, agrotoxicos e produtos quimicos controlados.',
    quandoExige: 'Quando o produto consta em lista de controle ambiental ou em convencao internacional como CITES.',
    sistema: 'LPCO no Portal Unico, com cadastro tecnico federal do importador.',
    documentos: [
      { id: 'ctf', nome: 'Cadastro Tecnico Federal ativo', obrigatorio: true, atencao: 'Cadastro do importador precisa estar regular antes do pedido.' },
      { id: 'licenca-ambiental', nome: 'Licenca ou autorizacao de importacao', obrigatorio: true, atencao: 'Especifica por produto e quantidade.' },
      { id: 'cites', nome: 'Certificado CITES', obrigatorio: false, atencao: 'Para especies listadas na convencao, exigido tambem na origem.' },
    ],
    fluxoConferencia: [
      'Conferir se a NCM tem controle ambiental',
      'Manter o Cadastro Tecnico Federal regular',
      'Solicitar licenca antes do embarque',
      'Anuencia via LPCO',
    ],
    errosComuns: [
      'Importar madeira ou derivado sem verificar exigencia de origem legal.',
      'Cadastro tecnico vencido no momento do pedido de licenca.',
    ],
    impactoPrazo: 'Controle ambiental costuma exigir documento da origem: sem planejamento pre-embarque, a carga fica retida.',
  },
  {
    id: 'exercito',
    sigla: 'Exercito',
    nome: 'Comando do Exercito - Produtos Controlados',
    baseReal: false,
    escopo: 'Produtos controlados pelo Exercito: armas, municoes, explosivos, precursores quimicos e alguns produtos quimicos de uso industrial.',
    quandoExige: 'Quando o produto consta na lista de produtos controlados (R-105).',
    sistema: 'LPCO no Portal Unico, vinculado a registro e certificado do importador.',
    documentos: [
      { id: 'cr-exercito', nome: 'Certificado de Registro no Exercito', obrigatorio: true, atencao: 'O importador precisa ser registrado para o tipo de produto.' },
      { id: 'autorizacao-importacao', nome: 'Autorizacao de importacao', obrigatorio: true, atencao: 'Por operacao e por quantidade.' },
    ],
    fluxoConferencia: ['Verificar enquadramento como produto controlado', 'Obter registro e autorizacao', 'LPCO e anuencia'],
    errosComuns: ['Tratar precursor quimico de uso industrial como produto comum.'],
    impactoPrazo: 'Processo lento e formal: planejar com folga.',
  },
  {
    id: 'policia-federal',
    sigla: 'Policia Federal',
    nome: 'Departamento de Policia Federal',
    baseReal: false,
    escopo: 'Produtos quimicos controlados que podem ser desviados para producao de entorpecentes.',
    quandoExige: 'Quando o produto consta na lista de quimicos controlados.',
    sistema: 'LPCO no Portal Unico, vinculado a licenca de funcionamento.',
    documentos: [
      { id: 'licenca-funcionamento', nome: 'Licenca de funcionamento da PF', obrigatorio: true, atencao: 'Precisa estar vigente e cobrir o produto.' },
      { id: 'mapa-controle', nome: 'Mapas de controle de movimentacao', obrigatorio: true, atencao: 'Obrigacao continua apos a importacao.' },
    ],
    fluxoConferencia: ['Verificar lista de controlados', 'Manter licenca vigente', 'LPCO e anuencia'],
    errosComuns: ['Esquecer a obrigacao periodica de mapas apos nacionalizar.'],
    impactoPrazo: 'Exigencia continua, nao pontual: falha no controle posterior afeta a proxima importacao.',
  },
];

export function getOrgaoAnuente(id) {
  return ORGAOS_ANUENTES.find(orgao => orgao.id === id) || null;
}

export function getDocumentosObrigatorios(id) {
  const orgao = getOrgaoAnuente(id);
  if (!orgao) return [];
  return orgao.documentos.filter(documento => documento.obrigatorio);
}

/**
 * Sugere anuentes a partir do capitulo da NCM.
 *
 * Serve como ponto de partida do treino, nao como resposta oficial: a exigencia
 * real e definida pelo tratamento administrativo da NCM no Portal Unico.
 */
export function sugerirAnuentesPorNCM(ncm) {
  const digitos = String(ncm || '').replace(/\D/g, '');
  if (digitos.length < 2) return [];

  const capitulo = digitos.slice(0, 2);
  const sugestoes = [];

  const capitulosAgro = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '15', '16', '17', '18', '19', '20', '21', '22', '23'];
  if (capitulosAgro.includes(capitulo)) {
    sugestoes.push('mapa');
    sugestoes.push('anvisa');
  }

  if (['28', '29', '38'].includes(capitulo)) {
    sugestoes.push('policia-federal');
    sugestoes.push('exercito');
    sugestoes.push('ibama');
  }

  if (['44'].includes(capitulo)) sugestoes.push('ibama');
  if (['30', '33', '34'].includes(capitulo)) sugestoes.push('anvisa');
  if (['40', '85', '95', '65'].includes(capitulo)) sugestoes.push('inmetro');
  if (['93'].includes(capitulo)) sugestoes.push('exercito');

  return [...new Set(sugestoes)];
}

export default { ORGAOS_ANUENTES, getOrgaoAnuente, getDocumentosObrigatorios, sugerirAnuentesPorNCM };
