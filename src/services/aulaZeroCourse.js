const FLOW_EXPECTATIONS = [
  {
    id: 'produto',
    label: 'produto ou mercadoria',
    aliases: ['produto', 'mercadoria', 'item', 'sku', 'maquina', 'carga'],
  },
  {
    id: 'ncm',
    label: 'NCM ou classificação fiscal',
    aliases: ['ncm', 'classificacao fiscal', 'classificação fiscal', 'codigo fiscal', 'código fiscal'],
  },
  {
    id: 'incoterm',
    label: 'Incoterm',
    aliases: ['incoterm', 'fob', 'cif', 'exw', 'dap', 'responsabilidades'],
  },
  {
    id: 'documentos',
    label: 'documentos comerciais e aduaneiros',
    aliases: ['documento', 'documentos', 'invoice', 'proforma', 'packing list', 'due', 'duimp', 'li'],
  },
  {
    id: 'transporte',
    label: 'transporte internacional',
    aliases: ['transporte', 'frete', 'navio', 'aereo', 'aéreo', 'bl', 'awb', 'logistica', 'logística'],
  },
  {
    id: 'aduana',
    label: 'aduana ou despacho',
    aliases: ['aduana', 'despacho', 'receita federal', 'canal', 'desembaraco', 'desembaraço'],
  },
  {
    id: 'cambio',
    label: 'câmbio e pagamento',
    aliases: ['cambio', 'câmbio', 'pagamento', 'banco', 'contrato de cambio', 'carta de credito'],
  },
  {
    id: 'conciliacao',
    label: 'conciliação entre dados',
    aliases: ['conciliar', 'conciliacao', 'conciliação', 'coerencia', 'coerência', 'divergencia', 'divergência'],
  },
];

export const AULA_ZERO_LAB_TASKS = [
  {
    id: 'abriuCenarios',
    label: 'Abri o módulo de cenários ou localizei onde criarei minha primeira operação.',
  },
  {
    id: 'identificouFluxo',
    label: 'Identifiquei se a operação simulada será importação ou exportação.',
  },
  {
    id: 'anotouPrimeiroDocumento',
    label: 'Anotei qual documento deve nascer primeiro: Proforma/PO na compra ou Invoice/DU-E na venda.',
  },
];

export const AULA_ZERO_COERENCIA_OPTIONS = [
  {
    id: 'ignorar',
    texto: 'Ignorar a divergência e seguir para a DUIMP, porque o sistema vai corrigir depois.',
    correct: false,
    feedback: 'Cuidado: documento ruim contamina a operação inteira. Antes da declaração, o profissional corrige a origem do dado.',
  },
  {
    id: 'valor-divergente',
    texto: 'Parar, comparar Proforma, PO e Invoice, corrigir valor/quantidade e registrar a versão válida.',
    correct: true,
    feedback: 'Correto. A competência central do analista é manter os documentos coerentes antes de avançar para aduana e câmbio.',
  },
  {
    id: 'trocar-incoterm',
    texto: 'Trocar automaticamente o Incoterm para CIF, mesmo sem confirmar com o fornecedor.',
    correct: false,
    feedback: 'Não faça isso. Incoterm é condição negociada; alterar sem evidência pode mudar custo, risco e responsabilidade.',
  },
];

export const AULA_ZERO_COURSE = {
  id: 'aula-0',
  titulo: 'Aula 0 - Comércio Exterior do Zero',
  subtitulo: 'Mapa mental, texto de aula, apostila e primeira prática antes da trilha pesada.',
  objetivo:
    'Fazer o aluno enxergar uma operação inteira antes de enfrentar siglas, legislação, documentos e módulos avançados.',
  partes: [
    {
      id: 'parte-1',
      titulo: 'O que é uma operação COMEX',
      duracao: '8 min',
      resumo: 'Importar é comprar de fora; exportar é vender para fora. Em ambos os casos, a empresa precisa controlar mercadoria, contrato, documentos, transporte, aduana e dinheiro.',
    },
    {
      id: 'parte-2',
      titulo: 'Quem participa e por que tantos documentos existem',
      duracao: '10 min',
      resumo: 'Empresa, fornecedor ou cliente, banco, transportador, despachante, Receita Federal e órgãos anuentes atuam no mesmo fluxo. Documentos são a prova operacional desse fluxo.',
    },
    {
      id: 'parte-3',
      titulo: 'Como estudar usando o simulador',
      duracao: '7 min',
      resumo: 'A trilha ensina conceitos; os cenários criam contexto; os documentos viram evidência; a avaliação aponta lacunas. O aluno deve alternar aprender, praticar e revisar.',
    },
    {
      id: 'parte-4',
      titulo: 'Primeira missão prática',
      duracao: '15 min',
      resumo: 'Descrever um fluxo simples, identificar uma divergência documental e preparar a primeira operação simulada.',
    },
  ],
  secoes: [
    {
      titulo: '1. Comércio exterior não começa na aduana',
      paragrafos: [
        'Uma operação COMEX começa quando uma empresa decide comprar ou vender algo fora do país. Antes de existir DUIMP, DU-E, LI ou despacho, existe uma decisão comercial: qual produto, com quem negociar, em qual moeda, sob qual Incoterm, com qual prazo e com qual risco.',
        'O erro do iniciante é achar que comércio exterior é apenas preencher telas. O profissional entende que cada campo preenchido vem de uma decisão anterior: classificação fiscal, preço, quantidade, país de origem, país de aquisição, modalidade de transporte, forma de pagamento e tratamento administrativo.',
      ],
    },
    {
      titulo: '2. O fluxo mínimo de uma operação',
      paragrafos: [
        'Em uma importação simples, o fluxo passa por necessidade de compra, escolha do fornecedor, Proforma Invoice, Purchase Order, classificação NCM, análise de impostos e anuências, contratação de frete e seguro, emissão de documentos internacionais, registro da declaração, despacho aduaneiro, pagamento e entrada da mercadoria.',
        'Em uma exportação simples, o fluxo começa na venda, passa por negociação comercial, Invoice, Packing List, transporte internacional, DU-E, eventual certificado de origem, embarque, fechamento cambial e comprovação documental.',
      ],
    },
    {
      titulo: '3. A regra de ouro: documentos precisam conversar',
      paragrafos: [
        'Se a Proforma diz 100 unidades, a PO diz 90, a Invoice diz 110 e a declaração usa 100, a operação já está doente. O papel do analista é encontrar divergências antes que elas virem atraso, multa, retrabalho ou custo financeiro.',
        'Por isso o simulador deve ser usado como ambiente de prática: você cria uma operação, preenche documentos, compara dados e aprende a justificar decisões. A meta é construir critério profissional.',
      ],
    },
    {
      titulo: '4. Como esta formação deve funcionar',
      paragrafos: [
        'Cada aula precisa entregar três coisas: conteúdo explicado, material de consulta e prática verificável. A teoria responde "por quê"; a apostila ajuda a revisar; o exercício força a aplicar em uma situação parecida com trabalho real.',
        'A avaliação ideal combina feedback de IA com rotinas determinísticas do simulador. Quando a IA estiver indisponível, o aluno ainda deve receber orientação honesta: o que está bom, o que falta e qual próximo passo tomar.',
      ],
    },
  ],
  praticas: [
    {
      id: 'fluxoOperacional',
      titulo: 'Prática 1 - Explique o fluxo',
      tipo: 'texto',
      enunciado:
        'Escreva, em linguagem simples, como uma importação ou exportação sai da negociação e chega até entrega/pagamento. Use pelo menos seis elementos operacionais.',
    },
    {
      id: 'coerenciaDocumental',
      titulo: 'Prática 2 - Corrija a decisão',
      tipo: 'multipla-escolha',
      enunciado:
        'A Proforma mostra 100 unidades a USD 10, a PO mostra 90 unidades e a Invoice veio com 110 unidades. O que o analista deve fazer?',
      opcoes: AULA_ZERO_COERENCIA_OPTIONS,
    },
    {
      id: 'primeiroLaboratorio',
      titulo: 'Prática 3 - Prepare o laboratório',
      tipo: 'checklist',
      enunciado:
        'Antes de avançar, localize onde a primeira operação será criada e registre mentalmente qual documento nasce primeiro.',
      tarefas: AULA_ZERO_LAB_TASKS,
    },
  ],
};

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function evaluateAulaZeroFluxoResposta(text = '') {
  const original = String(text ?? '');
  const normalized = normalizeText(original);
  const found = FLOW_EXPECTATIONS.filter(expectation => (
    expectation.aliases.some(alias => normalized.includes(normalizeText(alias)))
  ));
  const missing = FLOW_EXPECTATIONS.filter(expectation => !found.includes(expectation));
  const hasMinimumLength = original.trim().length >= 100;
  const score = Math.min(10, Math.round((((found.length / FLOW_EXPECTATIONS.length) * 8) + (hasMinimumLength ? 2 : 0)) * 10) / 10);
  const approved = score >= 7 && found.length >= 6 && hasMinimumLength;

  return {
    score,
    approved,
    status: approved ? 'aprovado' : 'revisar',
    foundKeywords: found.map(item => item.id),
    missingKeywords: missing.map(item => item.id),
    missingLabels: missing.map(item => item.label),
    textLength: original.trim().length,
    feedback: approved
      ? 'Boa resposta: você conectou negociação, mercadoria, documentos, transporte, aduana e financeiro como um fluxo operacional.'
      : `Ainda falta transformar a explicação em fluxo profissional. Inclua: ${missing.slice(0, 4).map(item => item.label).join(', ')}.`,
  };
}

export function evaluateAulaZeroCoerencia(optionId = '') {
  const selected = AULA_ZERO_COERENCIA_OPTIONS.find(option => option.id === optionId) || null;

  return {
    selected,
    approved: Boolean(selected?.correct),
    status: selected?.correct ? 'aprovado' : 'revisar',
    feedback: selected?.feedback || 'Escolha uma resposta para receber feedback sobre a decisão documental.',
  };
}

export function getAulaZeroPracticeStatus(progressInput = {}) {
  const source = isPlainObject(progressInput.aulaZeroPraticas)
    ? progressInput.aulaZeroPraticas
    : progressInput;
  const laboratorio = isPlainObject(source.primeiroLaboratorio) ? source.primeiroLaboratorio : {};
  const fluxo = evaluateAulaZeroFluxoResposta(source.fluxoOperacional || '');
  const coerencia = evaluateAulaZeroCoerencia(source.coerenciaDocumental || '');
  const labCount = AULA_ZERO_LAB_TASKS.filter(task => laboratorio[task.id]).length;
  const laboratorioDone = labCount === AULA_ZERO_LAB_TASKS.length;

  return {
    fluxo,
    fluxoDone: fluxo.approved,
    coerencia,
    coerenciaDone: coerencia.approved,
    labCount,
    labTotal: AULA_ZERO_LAB_TASKS.length,
    laboratorioDone,
    done: fluxo.approved && coerencia.approved && laboratorioDone,
  };
}

export function buildAulaZeroApostilaPdfDefinition({ generatedAt = new Date() } = {}) {
  return {
    filename: 'aula-0-comex-do-zero.pdf',
    title: AULA_ZERO_COURSE.titulo,
    subtitle: AULA_ZERO_COURSE.subtitulo,
    metadata: [
      { label: 'Curso', value: 'Simulador COMEX' },
      { label: 'Tipo', value: 'Apostila da aula inaugural' },
      { label: 'Gerado em', value: generatedAt.toLocaleString('pt-BR') },
    ],
    sections: [
      {
        title: 'Objetivo da aula',
        text: AULA_ZERO_COURSE.objetivo,
      },
      ...AULA_ZERO_COURSE.secoes.map(secao => ({
        title: secao.titulo,
        text: secao.paragrafos.join(' '),
      })),
      {
        title: 'Checklist profissional',
        text: [
          '1. Sei dizer se a operação é importação ou exportação.',
          '2. Sei qual produto está sendo negociado e qual NCM deverá ser estudada.',
          '3. Sei qual Incoterm foi negociado e quem assume custo, risco e transporte.',
          '4. Sei quais documentos precisam existir e quais dados precisam bater entre eles.',
          '5. Sei que aduana, câmbio e logística dependem da qualidade dos dados anteriores.',
        ].join(' '),
      },
      {
        title: 'Exercício prático',
        text: 'Explique uma operação COMEX em uma frase operacional. Depois, revise se sua frase cita produto, NCM, Incoterm, documentos, transporte, aduana e pagamento/câmbio.',
      },
    ],
    notes: [
      'Esta apostila é propositalmente introdutória: ela existe para tirar o aluno do zero antes da trilha curricular completa.',
      'Depois da Aula 0, o aluno deve praticar criando uma operação simulada e preenchendo os primeiros documentos.',
    ],
  };
}
