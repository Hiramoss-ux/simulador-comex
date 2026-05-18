const IMPORT_PLAN_EXPECTATIONS = [
  {
    id: 'produto',
    label: 'produto ou necessidade de compra',
    aliases: ['produto', 'mercadoria', 'necessidade', 'demanda', 'maquina', 'matéria-prima', 'materia-prima'],
  },
  {
    id: 'fornecedor',
    label: 'fornecedor e due diligence',
    aliases: ['fornecedor', 'fabricante', 'due diligence', 'background check', 'proforma', 'cotacao', 'cotação'],
  },
  {
    id: 'radar',
    label: 'habilitação RADAR/Siscomex',
    aliases: ['radar', 'siscomex', 'habilitacao', 'habilitação', 'expressa', 'limitada', 'ilimitada'],
  },
  {
    id: 'ncm',
    label: 'NCM e classificação fiscal',
    aliases: ['ncm', 'classificacao fiscal', 'classificação fiscal', 'sistema harmonizado', 'hs code'],
  },
  {
    id: 'incoterm',
    label: 'Incoterm e responsabilidade logística',
    aliases: ['incoterm', 'fob', 'cif', 'exw', 'dap', 'frete', 'seguro', 'risco logístico', 'risco logistico'],
  },
  {
    id: 'pagamento',
    label: 'forma de pagamento e câmbio',
    aliases: ['pagamento', 'cambio', 'câmbio', 'carta de credito', 'carta de crédito', 'antecipado', 'finimp'],
  },
  {
    id: 'custo',
    label: 'custo importado ou landed cost',
    aliases: ['custo', 'landed cost', 'valor aduaneiro', 'ii', 'ipi', 'pis', 'cofins', 'icms', 'taxa siscomex', 'afrmm'],
  },
  {
    id: 'licenciamento',
    label: 'licenciamento, LI/LPCO ou anuente',
    aliases: ['licenciamento', 'li', 'lpco', 'anuente', 'decex', 'anvisa', 'mapa', 'inmetro', 'nao automatico', 'não automático'],
  },
  {
    id: 'cronograma',
    label: 'cronograma e lead time',
    aliases: ['cronograma', 'lead time', 'prazo', 'embarque', 'chegada', 'desembaraco', 'desembaraço'],
  },
  {
    id: 'riscos',
    label: 'risco e controle preventivo',
    aliases: ['risco', 'antidumping', 'compliance', 'divergencia', 'divergência', 'multa', 'exigencia', 'exigência', 'controle'],
  },
];

const IMPORT_DOC_EXPECTATIONS = [
  {
    id: 'po',
    label: 'Purchase Order ou pedido de compra',
    aliases: ['purchase order', 'po', 'pedido de compra', 'ordem de compra'],
  },
  {
    id: 'incoterm',
    label: 'Incoterm e responsabilidades',
    aliases: ['incoterm', 'fob', 'cif', 'exw', 'dap', 'responsabilidade', 'risco', 'custo'],
  },
  {
    id: 'invoice',
    label: 'Commercial Invoice',
    aliases: ['invoice', 'commercial invoice', 'fatura comercial'],
  },
  {
    id: 'packing',
    label: 'Packing List ou romaneio',
    aliases: ['packing list', 'romaneio', 'volumes', 'peso bruto', 'peso liquido', 'peso líquido'],
  },
  {
    id: 'transporte',
    label: 'documento de transporte BL/AWB/CRT',
    aliases: ['bl', 'awb', 'crt', 'conhecimento de embarque', 'bill of lading', 'air waybill', 'transporte'],
  },
  {
    id: 'seguro',
    label: 'seguro internacional quando aplicável',
    aliases: ['seguro', 'apolice', 'apólice', 'cobertura', 'cif'],
  },
  {
    id: 'pagamento',
    label: 'pagamento internacional ou carta de crédito',
    aliases: ['pagamento', 'carta de credito', 'carta de crédito', 'lc', 'l/c', 'cobranca', 'cobrança', 'cambio', 'câmbio'],
  },
  {
    id: 'landedCost',
    label: 'landed cost e despesas internas',
    aliases: ['landed cost', 'custo nacionalizado', 'armazenagem', 'capatazia', 'afrmm', 'despachante', 'numerario', 'numerário'],
  },
  {
    id: 'conferencia',
    label: 'conferência documental',
    aliases: ['conferencia', 'conferência', 'divergencia', 'divergência', 'coerencia', 'coerência', 'comparar', 'validar'],
  },
  {
    id: 'cronograma',
    label: 'cronograma logístico e financeiro',
    aliases: ['cronograma', 'lead time', 'embarque', 'chegada', 'prazo', 'follow-up', 'follow up'],
  },
];

const IMPORT_CLEARANCE_EXPECTATIONS = [
  {
    id: 'chegada',
    label: 'chegada da carga e presença de carga',
    aliases: ['chegada', 'presenca de carga', 'presença de carga', 'armazenagem', 'terminal', 'cct', 'ce mercante'],
  },
  {
    id: 'duimp',
    label: 'DUIMP ou DI',
    aliases: ['duimp', 'di', 'declaracao de importacao', 'declaração de importação', 'declaracao unica', 'declaração única'],
  },
  {
    id: 'li',
    label: 'LI/LPCO e tratamento administrativo',
    aliases: ['li', 'lpco', 'licenciamento', 'tratamento administrativo', 'anuente'],
  },
  {
    id: 'tributos',
    label: 'tributos e pagamento',
    aliases: ['tributos', 'ii', 'ipi', 'pis', 'cofins', 'icms', 'darf', 'gru', 'taxa siscomex'],
  },
  {
    id: 'parametrizacao',
    label: 'parametrização de canais',
    aliases: ['parametrizacao', 'parametrização', 'canal verde', 'canal amarelo', 'canal vermelho', 'canal cinza'],
  },
  {
    id: 'conferencia',
    label: 'conferência aduaneira',
    aliases: ['conferencia', 'conferência', 'documental', 'fisica', 'física', 'vistoria', 'amostragem'],
  },
  {
    id: 'exigencia',
    label: 'exigência fiscal ou retificação',
    aliases: ['exigencia', 'exigência', 'retificacao', 'retificação', 'intimacao', 'intimação', 'resposta'],
  },
  {
    id: 'desembaraco',
    label: 'desembaraço e comprovante de importação',
    aliases: ['desembaraco', 'desembaraço', 'comprovante de importacao', 'comprovante de importação', 'nacionalizacao', 'nacionalização'],
  },
  {
    id: 'nfe',
    label: 'NF-e de entrada e retirada',
    aliases: ['nf-e', 'nfe', 'nota fiscal', 'entrada', 'retirada', 'transporte interno'],
  },
  {
    id: 'riscos',
    label: 'riscos, infrações e controle',
    aliases: ['risco', 'multa', 'infracao', 'infração', 'perdimento', 'controle', 'auditoria', 'prazo'],
  },
];

const IMPORT_ADVANCED_EXPECTATIONS = [
  {
    id: 'regime',
    label: 'regime especial ou estratégia escolhida',
    aliases: ['regime especial', 'regime', 'estrategia', 'estratégia', 'beneficio', 'benefício'],
  },
  {
    id: 'drawback',
    label: 'Drawback quando aplicável',
    aliases: ['drawback', 'suspensao', 'suspensão', 'isencao', 'isenção', 'restituicao', 'restituição'],
  },
  {
    id: 'recof',
    label: 'RECOF ou RECOF-SPED',
    aliases: ['recof', 'recof-sped', 'sped'],
  },
  {
    id: 'admissao',
    label: 'admissão temporária',
    aliases: ['admissao temporaria', 'admissão temporária', 'temporaria', 'temporária'],
  },
  {
    id: 'entreposto',
    label: 'entreposto ou armazenagem estratégica',
    aliases: ['entreposto', 'armazenagem', 'suspensao tributaria', 'suspensão tributária'],
  },
  {
    id: 'estrutura',
    label: 'importação direta, conta e ordem ou encomenda',
    aliases: ['conta e ordem', 'encomenda', 'importacao direta', 'importação direta', 'trading', 'adquirente', 'encomendante'],
  },
  {
    id: 'compliance',
    label: 'compliance, OEA e controles internos',
    aliases: ['compliance', 'oea', 'controle interno', 'controles internos', 'auditoria', 'rastreabilidade'],
  },
  {
    id: 'dueDiligence',
    label: 'due diligence anticorrupção e fornecedor',
    aliases: ['due diligence', 'anticorrupcao', 'anticorrupção', 'fornecedor', 'terceiro', 'risco reputacional'],
  },
  {
    id: 'ganho',
    label: 'ganho financeiro e custo tributário',
    aliases: ['ganho', 'economia', 'custo', 'tributario', 'tributário', 'fluxo de caixa', 'margem'],
  },
  {
    id: 'matriz',
    label: 'matriz de risco e decisão executiva',
    aliases: ['matriz', 'risco', 'decisao', 'decisão', 'parecer', 'recomendacao', 'recomendação'],
  },
];

export const GUIDED_LESSON_LAB_TASKS = {
  'imp-01': [
    {
      id: 'cenarioImportacao',
      label: 'Criei ou escolhi um cenário de importação para trabalhar com uma operação concreta.',
    },
    {
      id: 'ncmInvestigada',
      label: 'Consultei NCM/tratamento administrativo antes de assumir que a compra é simples.',
    },
    {
      id: 'custoSimulado',
      label: 'Simulei custo preliminar, tributos e despesas antes de aprovar a compra.',
    },
    {
      id: 'riscoRegistrado',
      label: 'Registrei pelo menos um risco e uma ação preventiva antes do embarque.',
    },
  ],
  'imp-02': [
    {
      id: 'poEmitida',
      label: 'Preparei uma Purchase Order coerente com fornecedor, produto, quantidade, preço, moeda e Incoterm.',
    },
    {
      id: 'documentosLogisticos',
      label: 'Listei quais documentos logísticos serão exigidos: Invoice, Packing List, BL/AWB/CRT e seguro quando aplicável.',
    },
    {
      id: 'pagamentoMapeado',
      label: 'Defini forma de pagamento e impacto de câmbio/carta de crédito/financeiro.',
    },
    {
      id: 'conferenciaFeita',
      label: 'Conferi se PO, Invoice, Packing List e transporte conversam antes do despacho.',
    },
  ],
  'imp-03': [
    {
      id: 'duimpRegistrada',
      label: 'Registrei ou revisei uma DUIMP/DI com dados coerentes da operação.',
    },
    {
      id: 'canalAnalisado',
      label: 'Analisei canal de parametrização e risco de conferência/exigência.',
    },
    {
      id: 'exigenciaRespondida',
      label: 'Simulei ou preparei resposta a exigência fiscal com evidências.',
    },
    {
      id: 'nfeFinanceiro',
      label: 'Conectei desembaraço com NF-e de entrada, retirada e financeiro.',
    },
  ],
  'imp-04': [
    {
      id: 'regimeSimulado',
      label: 'Simulei pelo menos um regime especial ou estrutura avançada para a operação.',
    },
    {
      id: 'estruturaComparada',
      label: 'Comparei importação direta, conta e ordem, encomenda ou trading quando aplicável.',
    },
    {
      id: 'ganhoCalculado',
      label: 'Estimei ganho financeiro, custo tributário e impacto no fluxo de caixa.',
    },
    {
      id: 'matrizRisco',
      label: 'Montei matriz de risco/compliance antes de recomendar a estratégia.',
    },
  ],
};

const IMPORT_DECISION_OPTIONS = [
  {
    id: 'seguir-compra',
    texto: 'Emitir a PO imediatamente, porque preço baixo é o principal critério da importação.',
    correct: false,
    feedback: 'Preço baixo sem NCM, tratamento administrativo, custo e risco pode virar atraso caro. A compra ainda não está pronta.',
  },
  {
    id: 'congelar-e-validar',
    texto: 'Congelar a decisão comercial até validar NCM, RADAR, licenciamento, custo nacionalizado, prazo e risco do fornecedor.',
    correct: true,
    feedback: 'Correto. Planejamento profissional evita comprar algo que depois trava por LI, anuente, antidumping, custo ou falta de habilitação.',
  },
  {
    id: 'registrar-duimp',
    texto: 'Registrar a DUIMP antes do embarque para descobrir depois se há licenciamento.',
    correct: false,
    feedback: 'Inverteu o fluxo. Tratamento administrativo e licenciamento precisam ser avaliados antes da compra/embarque.',
  },
];

const IMPORT_DOC_DECISION_OPTIONS = [
  {
    id: 'seguir-despacho',
    texto: 'Seguir para o despacho e ajustar divergências somente se a Receita Federal exigir.',
    correct: false,
    feedback: 'Não é postura profissional. Divergência documental precisa ser corrigida antes de contaminar declaração, câmbio e nacionalização.',
  },
  {
    id: 'corrigir-origem',
    texto: 'Parar o fluxo, comparar PO, Invoice, Packing List e BL/AWB, corrigir a origem do dado e salvar a versão válida.',
    correct: true,
    feedback: 'Correto. O analista protege a operação quando corrige o documento de origem antes do registro aduaneiro.',
  },
  {
    id: 'alterar-ncm',
    texto: 'Alterar a NCM para tentar reduzir imposto e compensar o custo da divergência.',
    correct: false,
    feedback: 'Classificação fiscal não é ferramenta para compensar erro documental. NCM deve refletir a mercadoria real.',
  },
];

const IMPORT_CLEARANCE_DECISION_OPTIONS = [
  {
    id: 'responder-sem-evidencia',
    texto: 'Responder a exigência rapidamente com texto genérico para tentar liberar a carga.',
    correct: false,
    feedback: 'Resposta sem evidência aumenta risco de nova exigência, multa ou indeferimento. A resposta precisa provar o dado declarado.',
  },
  {
    id: 'montar-dossie',
    texto: 'Montar dossiê com documentos, identificar o ponto questionado, corrigir/retificar se necessário e responder com evidência.',
    correct: true,
    feedback: 'Correto. Despacho profissional combina documento, justificativa, retificação quando cabível e rastreabilidade.',
  },
  {
    id: 'cancelar-operacao',
    texto: 'Cancelar a operação sempre que cair em canal amarelo ou vermelho.',
    correct: false,
    feedback: 'Canal de conferência não significa cancelamento automático. Significa que a operação precisa ser comprovada e acompanhada.',
  },
];

const IMPORT_ADVANCED_DECISION_OPTIONS = [
  {
    id: 'menor-imposto',
    texto: 'Escolher automaticamente a opção com menor imposto estimado, mesmo sem checar requisitos e controles.',
    correct: false,
    feedback: 'Economia sem elegibilidade e controle vira risco fiscal. Regime especial exige requisito, obrigação e rastreabilidade.',
  },
  {
    id: 'parecer-completo',
    texto: 'Comparar economia, requisitos legais, obrigações acessórias, prazo, controles, risco fiscal e capacidade operacional antes de recomendar.',
    correct: true,
    feedback: 'Correto. Estratégia avançada exige parecer: ganho financeiro só é bom se a empresa consegue cumprir o regime e defender a operação.',
  },
  {
    id: 'terceirizar-tudo',
    texto: 'Transferir a decisão integralmente para uma trading e não auditar a estrutura.',
    correct: false,
    feedback: 'Trading ajuda, mas não elimina responsabilidade. Conta e ordem/encomenda exigem contrato, papéis claros, compliance e documentação.',
  },
];

export const GUIDED_LESSON_COURSES = {
  'imp-01': {
    id: 'imp-01',
    titulo: 'Aula 1 - Planejamento Estratégico da Importação',
    subtitulo: 'Da necessidade de compra à decisão: importar ou não importar.',
    objetivo:
      'Ensinar o aluno a planejar uma importação antes de comprometer dinheiro, fornecedor, embarque e documentos.',
    partes: [
      {
        id: 'p1',
        titulo: 'A importação começa antes da compra',
        duracao: '15 min',
        resumo: 'Defina necessidade, produto, fornecedor, preço, prazo e objetivo empresarial antes de falar em DUIMP.',
      },
      {
        id: 'p2',
        titulo: 'Habilitação, fornecedor e condição comercial',
        duracao: '20 min',
        resumo: 'Verifique RADAR/Siscomex, due diligence do fornecedor, Proforma, Incoterm, moeda e forma de pagamento.',
      },
      {
        id: 'p3',
        titulo: 'NCM, licenciamento e custo nacionalizado',
        duracao: '30 min',
        resumo: 'Classificação fiscal, tratamento administrativo, anuentes, tributos e landed cost decidem a viabilidade real.',
      },
      {
        id: 'p4',
        titulo: 'Cronograma, riscos e decisão executiva',
        duracao: '25 min',
        resumo: 'Transforme os dados em plano: prazo, responsáveis, riscos preventivos e decisão de seguir, pausar ou reprovar.',
      },
    ],
    secoes: [
      {
        titulo: '1. Planejar é proteger a operação',
        paragrafos: [
          'Uma importação mal planejada parece barata no início e cara no final. O preço FOB ou EXW do fornecedor é apenas uma parte da decisão. O analista precisa enxergar custo nacionalizado, prazo, risco de licenciamento, tributos, câmbio, logística, documentação e capacidade da empresa de operar no Siscomex.',
          'O primeiro raciocínio profissional é simples: antes de comprar, eu sei exatamente o que estou comprando, de quem, sob qual condição comercial, por qual NCM, com quais controles administrativos e com qual custo final no Brasil?',
        ],
      },
      {
        titulo: '2. Habilitação e fornecedor',
        paragrafos: [
          'A empresa importadora precisa estar habilitada para operar. No Brasil, isso passa pela habilitação no Siscomex/RADAR, com modalidades como expressa, limitada e ilimitada. Se a capacidade declarada ou operacional não comporta a importação, o processo pode travar antes mesmo do embarque.',
          'O fornecedor também precisa ser investigado. O aluno deve olhar histórico, capacidade produtiva, qualidade, país de origem, condições de pagamento, documentos que ele consegue emitir e disposição para corrigir divergências antes do embarque.',
        ],
      },
      {
        titulo: '3. Proforma, Incoterm e pagamento',
        paragrafos: [
          'A Proforma Invoice é o primeiro documento comercial de referência. Ela deve indicar produto, quantidade, preço, moeda, Incoterm, dados do exportador, prazo, peso, origem, condições de pagamento e validade da oferta.',
          'O Incoterm muda custo e risco. Comprar EXW exige que o importador organize quase tudo desde a origem; comprar FOB desloca responsabilidade a partir do embarque; comprar CIF inclui frete e seguro no preço, mas não elimina análise de custo. Pagamento antecipado, cobrança, carta de crédito e FINIMP têm impactos distintos de risco e caixa.',
        ],
      },
      {
        titulo: '4. NCM, tratamento administrativo e custo',
        paragrafos: [
          'A NCM é a chave fiscal e administrativa da mercadoria. Ela influencia II, IPI, PIS/COFINS-Importação, ICMS, possíveis medidas antidumping, necessidade de LI/LPCO, anuentes e exigências técnicas. Classificação errada distorce custo, prazo e risco.',
          'O custo nacionalizado inclui valor aduaneiro, frete, seguro, tributos, Taxa Siscomex, AFRMM quando aplicável, armazenagem, capatazia, despachante, transporte interno e custos financeiros. A decisão correta compara o custo importado real com alternativa nacional, margem e prazo.',
        ],
      },
      {
        titulo: '5. Cronograma e decisão executiva',
        paragrafos: [
          'O plano de importação deve terminar com cronograma: cotação, aprovação interna, emissão de PO, eventual LI/LPCO, produção, embarque, trânsito, chegada, despacho, nacionalização, NF-e de entrada e entrega interna.',
          'A conclusão não é sempre "importar". Um bom analista pode recomendar seguir, pausar para validar NCM/licenciamento, renegociar Incoterm, trocar fornecedor, mudar pagamento ou reprovar a operação. Profissionalismo é decidir com evidência.',
        ],
      },
    ],
    praticas: [
      {
        id: 'planoImportacao',
        titulo: 'Prática 1 - Esboce o plano de importação',
        tipo: 'texto',
        enunciado:
          'Explique como você planejaria uma importação antes da compra. Inclua pelo menos sete elementos: produto, fornecedor, RADAR, NCM, Incoterm, pagamento, custo, licenciamento, cronograma e riscos.',
      },
      {
        id: 'decisaoViabilidade',
        titulo: 'Prática 2 - Decida como analista',
        tipo: 'multipla-escolha',
        enunciado:
          'O fornecedor ofereceu preço excelente, mas a NCM ainda é incerta, pode haver LI não automática e a empresa não confirmou limite RADAR. Qual é a decisão profissional?',
        opcoes: IMPORT_DECISION_OPTIONS,
      },
      {
        id: 'laboratorioImportacao',
        titulo: 'Prática 3 - Leve para o simulador',
        tipo: 'checklist',
        enunciado:
          'Use os módulos do app como laboratório da aula. A meta não é decorar: é produzir evidência operacional.',
        tarefas: GUIDED_LESSON_LAB_TASKS['imp-01'],
      },
    ],
    entregavel:
      'Plano de importação com fornecedor, NCM preliminar, Incoterm, pagamento, custo estimado, licenciamento, riscos e cronograma.',
  },
  'imp-02': {
    id: 'imp-02',
    titulo: 'Aula 2 - Operacionalização e Documentação da Importação',
    subtitulo: 'Da compra aprovada ao dossiê documental pronto para despacho.',
    objetivo:
      'Ensinar o aluno a transformar uma compra internacional aprovada em pacote documental coerente, rastreável e pronto para operação.',
    partes: [
      {
        id: 'p1',
        titulo: 'Purchase Order e confirmação da compra',
        duracao: '20 min',
        resumo: 'A PO consolida produto, quantidade, preço, moeda, Incoterm, prazo, pagamento e instruções documentais.',
      },
      {
        id: 'p2',
        titulo: 'Documentos comerciais e logísticos',
        duracao: '25 min',
        resumo: 'Invoice, Packing List, BL/AWB/CRT, seguro e certificados precisam formar uma cadeia coerente.',
      },
      {
        id: 'p3',
        titulo: 'Pagamento, câmbio e numerário',
        duracao: '20 min',
        resumo: 'Forma de pagamento, carta de crédito, contrato de câmbio e despesas internas impactam caixa e risco.',
      },
      {
        id: 'p4',
        titulo: 'Conferência pré-despacho',
        duracao: '25 min',
        resumo: 'Antes de DUIMP/DI, o analista confere divergências entre documentos, custos e cronograma.',
      },
    ],
    secoes: [
      {
        titulo: '1. A PO transforma negociação em obrigação operacional',
        paragrafos: [
          'Depois que a importação é aprovada, a Purchase Order vira a ponte entre negociação e execução. Ela precisa refletir exatamente o que foi acordado: comprador, fornecedor, produto, quantidade, preço, moeda, Incoterm, prazo, forma de pagamento, instruções de embarque e documentos esperados.',
          'Uma PO fraca cria ambiguidade. Se ela não exige dados corretos na Invoice, Packing List, certificado e documento de transporte, o fornecedor pode embarcar com informação incompleta e transferir o problema para o importador.',
        ],
      },
      {
        titulo: '2. O pacote documental mínimo',
        paragrafos: [
          'A Commercial Invoice registra a venda internacional. O Packing List detalha volumes, pesos, dimensões e embalagem. O BL, AWB ou CRT prova o transporte. O seguro documenta cobertura quando aplicável. Certificados podem comprovar origem, qualidade, condição sanitária, fitossanitária ou atendimento técnico.',
          'Esses documentos não são ilhas. Produto, quantidade, peso, valor, moeda, Incoterm, país de origem, exportador, importador e dados logísticos precisam conversar. Divergência pequena no começo pode virar exigência, atraso, multa, custo portuário e retrabalho.',
        ],
      },
      {
        titulo: '3. Pagamento, câmbio e carta de crédito',
        paragrafos: [
          'Pagamento antecipado aumenta risco do importador; pagamento a prazo exige controle financeiro; cobrança documentária depende de bancos; carta de crédito reduz risco, mas exige documentos rigorosamente conformes. Cada modalidade muda o nível de controle documental necessário.',
          'O financeiro não aparece só no fim. Frete, seguro, armazenagem, capatazia, AFRMM, despachante, numerário, tributos e variação cambial devem ser monitorados desde a PO para evitar uma importação tecnicamente correta e financeiramente ruim.',
        ],
      },
      {
        titulo: '4. Conferência pré-despacho',
        paragrafos: [
          'Antes de registrar DUIMP ou DI, o analista deve comparar PO, Invoice, Packing List, documento de transporte, seguro, LI/LPCO quando houver e memória de custo. A pergunta é: eu consigo defender cada dado declarado com um documento confiável?',
          'A conferência profissional busca divergências de valor, quantidade, peso, NCM, origem, Incoterm, moeda, exportador, importador, volumes, frete e seguro. Quando encontra erro, corrige a origem do dado e registra a versão válida antes de avançar.',
        ],
      },
    ],
    praticas: [
      {
        id: 'dossieImportacao',
        titulo: 'Prática 1 - Monte o dossiê documental',
        tipo: 'texto',
        enunciado:
          'Explique como você montaria e conferiria o dossiê documental de uma importação aprovada. Inclua PO, Incoterm, Invoice, Packing List, transporte, seguro, pagamento/câmbio, landed cost, conferência e cronograma.',
      },
      {
        id: 'decisaoDivergencia',
        titulo: 'Prática 2 - Trate uma divergência',
        tipo: 'multipla-escolha',
        enunciado:
          'A PO tem 100 unidades, a Invoice veio com 110, o Packing List mostra 10 volumes e o BL não bate com o peso informado. O que fazer?',
        opcoes: IMPORT_DOC_DECISION_OPTIONS,
      },
      {
        id: 'laboratorioDocumental',
        titulo: 'Prática 3 - Leve para o simulador',
        tipo: 'checklist',
        enunciado:
          'Use os módulos de documentos e financeiro como bancada da aula.',
        tarefas: GUIDED_LESSON_LAB_TASKS['imp-02'],
      },
    ],
    entregavel:
      'Dossiê documental de importação com PO, Incoterm, Invoice/Packing, transporte, pagamento, custos e conferência pré-despacho.',
  },
  'imp-03': {
    id: 'imp-03',
    titulo: 'Aula 3 - Despacho Aduaneiro de Importação',
    subtitulo: 'Da chegada da carga ao desembaraço, NF-e de entrada e retirada.',
    objetivo:
      'Ensinar o aluno a acompanhar o despacho de importação com DUIMP/DI, tributos, canais, exigências e nacionalização.',
    partes: [
      {
        id: 'p1',
        titulo: 'Chegada, presença de carga e preparação',
        duracao: '20 min',
        resumo: 'A carga chega ao terminal, os documentos são conferidos e o registro depende de dados consistentes.',
      },
      {
        id: 'p2',
        titulo: 'DUIMP/DI, tributos e tratamento administrativo',
        duracao: '30 min',
        resumo: 'A declaração reúne importador, fornecedor, NCM, valor, tributos, LI/LPCO e base documental.',
      },
      {
        id: 'p3',
        titulo: 'Parametrização, conferência e exigência',
        duracao: '25 min',
        resumo: 'Canal verde libera; amarelo, vermelho e cinza exigem prova documental, física ou análise especial.',
      },
      {
        id: 'p4',
        titulo: 'Desembaraço, NF-e e pós-despacho',
        duracao: '15 min',
        resumo: 'Depois da liberação, a operação ainda precisa de comprovante, NF-e de entrada, retirada, financeiro e arquivo.',
      },
    ],
    secoes: [
      {
        titulo: '1. O despacho começa antes do registro',
        paragrafos: [
          'Despacho aduaneiro não é apenas clicar em registrar declaração. Antes disso, o analista confirma chegada ou presença de carga, documentos comerciais, transporte, LI/LPCO quando houver, classificação fiscal, valor aduaneiro, tributos e coerência do dossiê.',
          'Se a operação chega ao despacho com documento divergente, NCM frágil ou custo mal calculado, o problema aparece em forma de exigência, canal, atraso, armazenagem e retrabalho.',
        ],
      },
      {
        titulo: '2. DUIMP/DI como espelho da operação',
        paragrafos: [
          'A DUIMP ou DI deve refletir a operação real: importador, exportador, fabricante, país de origem, país de aquisição, NCM, descrição, quantidade, unidade, valor, frete, seguro, acréscimos, deduções, tributos e tratamento administrativo.',
          'Cada dado declarado precisa ter origem documental. O profissional deve ser capaz de apontar onde o dado aparece: Proforma, PO, Invoice, Packing List, BL/AWB, LI/LPCO, seguro, contrato ou memória de cálculo.',
        ],
      },
      {
        titulo: '3. Canais de parametrização',
        paragrafos: [
          'No canal verde, o desembaraço tende a ocorrer sem conferência adicional. No amarelo, há conferência documental. No vermelho, há conferência documental e física. No cinza, pode haver procedimento especial de controle, normalmente ligado a suspeitas mais graves.',
          'O canal não deve ser tratado como sorte. Ele é resultado de gestão de risco. Histórico, NCM, valor, origem, importador, documentos e comportamento operacional podem influenciar o nível de atenção da fiscalização.',
        ],
      },
      {
        titulo: '4. Exigência fiscal e retificação',
        paragrafos: [
          'Quando há exigência, o analista precisa entender exatamente o que foi questionado. A resposta deve trazer documentos, explicação técnica e, quando necessário, retificação da declaração. Responder com texto genérico é má prática.',
          'Exigência bem tratada reduz atraso. Exigência mal tratada aumenta custo, gera nova intimação e pode expor a empresa a multa, perdimento ou contencioso.',
        ],
      },
      {
        titulo: '5. Desembaraço, NF-e e encerramento operacional',
        paragrafos: [
          'Após o desembaraço, a importação ainda precisa ser nacionalizada operacionalmente: comprovante de importação, emissão de NF-e de entrada, retirada da carga, transporte interno, conciliação financeira, fechamento de custos e arquivo do dossiê.',
          'Uma importação só está madura quando o aluno consegue ligar declaração, tributos, NF-e, financeiro e evidências. Essa visão separa o preenchimento de tela da operação profissional.',
        ],
      },
    ],
    praticas: [
      {
        id: 'fluxoDespacho',
        titulo: 'Prática 1 - Explique o fluxo de despacho',
        tipo: 'texto',
        enunciado:
          'Explique como acompanhar uma importação da chegada da carga ao desembaraço. Inclua chegada, DUIMP/DI, LI/LPCO, tributos, canais, conferência, exigência, desembaraço, NF-e e riscos.',
      },
      {
        id: 'decisaoExigencia',
        titulo: 'Prática 2 - Responda como profissional',
        tipo: 'multipla-escolha',
        enunciado:
          'A DUIMP caiu em canal amarelo e a fiscalização questionou valor, NCM e divergência entre Invoice e Packing List. Qual é a conduta correta?',
        opcoes: IMPORT_CLEARANCE_DECISION_OPTIONS,
      },
      {
        id: 'laboratorioDespacho',
        titulo: 'Prática 3 - Leve para o simulador',
        tipo: 'checklist',
        enunciado:
          'Use DUIMP/DI, exigências, NF-e e financeiro para fechar o ciclo de nacionalização.',
        tarefas: GUIDED_LESSON_LAB_TASKS['imp-03'],
      },
    ],
    entregavel:
      'Operação de importação nacionalizada com declaração, análise de canal, exigência tratada ou justificada, NF-e de entrada e conciliação financeira.',
  },
  'imp-04': {
    id: 'imp-04',
    titulo: 'Aula 4 - Estratégias Avançadas e Regimes Especiais Aplicados',
    subtitulo: 'Como escolher estrutura, regime e controle sem transformar economia em risco fiscal.',
    objetivo:
      'Ensinar o aluno a avaliar regimes especiais, estruturas de importação e compliance com visão de ganho, risco e capacidade operacional.',
    partes: [
      {
        id: 'p1',
        titulo: 'Por que regimes especiais existem',
        duracao: '20 min',
        resumo: 'Regimes especiais aliviam custo ou fluxo de caixa, mas exigem requisitos, controle e finalidade econômica.',
      },
      {
        id: 'p2',
        titulo: 'Drawback, RECOF e admissões',
        duracao: '30 min',
        resumo: 'Drawback, RECOF, admissão temporária e entreposto mudam tributação, prazo e obrigações.',
      },
      {
        id: 'p3',
        titulo: 'Estruturas de importação',
        duracao: '20 min',
        resumo: 'Importação direta, conta e ordem, encomenda e trading company mudam papéis, contratos e riscos.',
      },
      {
        id: 'p4',
        titulo: 'Compliance e parecer executivo',
        duracao: '20 min',
        resumo: 'A recomendação final deve comparar ganho, risco, controles, OEA, due diligence e rastreabilidade.',
      },
    ],
    secoes: [
      {
        titulo: '1. Estratégia avançada não é atalho',
        paragrafos: [
          'Regime especial não é truque para pagar menos imposto. É uma ferramenta jurídica e operacional para situações específicas. Quando bem aplicada, melhora caixa, competitividade e eficiência. Quando mal aplicada, gera autuação, multa, glosa de benefício e risco reputacional.',
          'A pergunta correta não é apenas "qual paga menos?". A pergunta profissional é: a empresa cumpre os requisitos, consegue controlar a operação, possui documentos, tem sistema, prazo, pessoal e governança para sustentar essa escolha?',
        ],
      },
      {
        titulo: '2. Drawback, RECOF, admissão temporária e entreposto',
        paragrafos: [
          'Drawback é relevante quando insumos importados serão usados em produto exportado. Pode envolver suspensão, isenção ou restituição, conforme modalidade e operação. O ponto crítico é provar vínculo entre importação, industrialização e exportação.',
          'RECOF e RECOF-SPED exigem controle mais robusto de estoque, industrialização e obrigações. Admissão temporária permite entrada por prazo e finalidade definidos. Entreposto pode suspender tributos enquanto a mercadoria permanece sob controle. Todos exigem rastreabilidade.',
        ],
      },
      {
        titulo: '3. Conta e ordem, encomenda e trading',
        paragrafos: [
          'Na importação direta, a própria empresa conduz a operação. Na conta e ordem, uma importadora atua por conta de adquirente. Na encomenda, a trading importa para revender ao encomendante. Cada estrutura muda responsabilidade, contrato, fluxo financeiro, documentação e risco fiscal.',
          'O aluno precisa entender que terceirizar execução não terceiriza integralmente o risco. A empresa deve auditar contrato, preço, interposição fraudulenta, origem de recursos, documentação e aderência à norma aplicável.',
        ],
      },
      {
        titulo: '4. OEA, compliance e due diligence',
        paragrafos: [
          'OEA e programas de compliance aduaneiro buscam previsibilidade, controles internos, segurança da cadeia e relacionamento mais qualificado com a Aduana. Mesmo fora de OEA, a empresa deve documentar classificação fiscal, origem, valor, fornecedor, pagamento e decisões críticas.',
          'Due diligence anticorrupção e de fornecedor é parte da estratégia. País de origem, sanções, reputação, intermediários, pagamentos incomuns e pressão por atalhos são sinais que precisam ser tratados antes de a operação avançar.',
        ],
      },
      {
        titulo: '5. Parecer de recomendação',
        paragrafos: [
          'A entrega profissional desta aula é um parecer: cenário, alternativas, ganho estimado, requisitos, riscos, controles necessários e recomendação final. Pode recomendar seguir, não seguir, testar piloto, contratar especialista ou reforçar controles antes de usar o regime.',
          'O melhor analista não é o que sempre encontra economia; é o que protege a empresa de economia artificial e constrói vantagem sustentável.',
        ],
      },
    ],
    praticas: [
      {
        id: 'parecerEstrategia',
        titulo: 'Prática 1 - Escreva o parecer de estratégia',
        tipo: 'texto',
        enunciado:
          'Explique qual estratégia ou regime você avaliaria para uma importação avançada. Inclua regime especial, Drawback/RECOF/admissão/entreposto quando cabível, estrutura direta/conta e ordem/encomenda, compliance, due diligence, ganho, matriz de risco e recomendação.',
      },
      {
        id: 'decisaoRegime',
        titulo: 'Prática 2 - Recomende com critério',
        tipo: 'multipla-escolha',
        enunciado:
          'A simulação mostra economia tributária alta em um regime especial, mas a empresa ainda não tem controle de estoque, contrato claro nem rastreabilidade documental. O que fazer?',
        opcoes: IMPORT_ADVANCED_DECISION_OPTIONS,
      },
      {
        id: 'laboratorioEstrategia',
        titulo: 'Prática 3 - Leve para o simulador',
        tipo: 'checklist',
        enunciado:
          'Use regimes, financeiro, dossiês e estudos de caso para transformar estratégia em evidência.',
        tarefas: GUIDED_LESSON_LAB_TASKS['imp-04'],
      },
    ],
    entregavel:
      'Parecer de estratégia avançada de importação com regime/estrutura, ganho financeiro, requisitos, controles, riscos e recomendação executiva.',
  },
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

function getTextExpectations(lessonId, practiceId) {
  if (lessonId === 'imp-01' && practiceId === 'planoImportacao') return IMPORT_PLAN_EXPECTATIONS;
  if (lessonId === 'imp-02' && practiceId === 'dossieImportacao') return IMPORT_DOC_EXPECTATIONS;
  if (lessonId === 'imp-03' && practiceId === 'fluxoDespacho') return IMPORT_CLEARANCE_EXPECTATIONS;
  if (lessonId === 'imp-04' && practiceId === 'parecerEstrategia') return IMPORT_ADVANCED_EXPECTATIONS;
  return [];
}

function getChoiceOptions(lessonId, practiceId) {
  const course = GUIDED_LESSON_COURSES[lessonId];
  const practice = course?.praticas.find(item => item.id === practiceId);
  return practice?.opcoes || [];
}

export function getGuidedLessonCourse(lessonId) {
  return GUIDED_LESSON_COURSES[lessonId] || null;
}

export function evaluateGuidedLessonTextPractice(lessonId, practiceId, text = '') {
  const original = String(text ?? '');
  const normalized = normalizeText(original);
  const expectations = getTextExpectations(lessonId, practiceId);
  const found = expectations.filter(expectation => (
    expectation.aliases.some(alias => normalized.includes(normalizeText(alias)))
  ));
  const missing = expectations.filter(expectation => !found.includes(expectation));
  const hasMinimumLength = original.trim().length >= 180;
  const score = expectations.length
    ? Math.min(10, Math.round((((found.length / expectations.length) * 8) + (hasMinimumLength ? 2 : 0)) * 10) / 10)
    : 0;
  const approved = score >= 7 && found.length >= 7 && hasMinimumLength;

  return {
    score,
    approved,
    status: approved ? 'aprovado' : 'revisar',
    foundKeywords: found.map(item => item.id),
    missingKeywords: missing.map(item => item.id),
    missingLabels: missing.map(item => item.label),
    textLength: original.trim().length,
    feedback: approved
      ? 'Bom plano: você saiu da compra por impulso e conectou produto, fornecedor, RADAR, NCM, custo, licenciamento, prazo e risco.'
      : `Plano ainda incompleto. Acrescente: ${missing.slice(0, 5).map(item => item.label).join(', ')}.`,
  };
}

export function evaluateGuidedLessonChoicePractice(lessonId, practiceId, optionId = '') {
  const selected = getChoiceOptions(lessonId, practiceId).find(option => option.id === optionId) || null;

  return {
    selected,
    approved: Boolean(selected?.correct),
    status: selected?.correct ? 'aprovado' : 'revisar',
    feedback: selected?.feedback || 'Escolha uma resposta para receber feedback sobre a decisão profissional.',
  };
}

export function getGuidedLessonPracticeStatus(lessonId, lessonPracticeInput = {}) {
  const course = getGuidedLessonCourse(lessonId);
  if (!course) return null;

  const source = isPlainObject(lessonPracticeInput) ? lessonPracticeInput : {};
  const textPractice = course.praticas.find(practice => practice.tipo === 'texto');
  const choicePractice = course.praticas.find(practice => practice.tipo === 'multipla-escolha');
  const checklistPractice = course.praticas.find(practice => practice.tipo === 'checklist');

  const textStatus = textPractice
    ? evaluateGuidedLessonTextPractice(lessonId, textPractice.id, source[textPractice.id] || '')
    : null;
  const choiceStatus = choicePractice
    ? evaluateGuidedLessonChoicePractice(lessonId, choicePractice.id, source[choicePractice.id] || '')
    : null;
  const checklistValues = checklistPractice && isPlainObject(source[checklistPractice.id])
    ? source[checklistPractice.id]
    : {};
  const checklistTotal = checklistPractice?.tarefas?.length || 0;
  const checklistCount = checklistPractice?.tarefas?.filter(task => checklistValues[task.id]).length || 0;
  const checklistDone = checklistTotal > 0 && checklistCount === checklistTotal;
  const done = Boolean(textStatus?.approved && choiceStatus?.approved && checklistDone);

  return {
    lessonId,
    textPracticeId: textPractice?.id || '',
    choicePracticeId: choicePractice?.id || '',
    checklistPracticeId: checklistPractice?.id || '',
    text: textStatus,
    choice: choiceStatus,
    checklistCount,
    checklistTotal,
    checklistDone,
    done,
  };
}

export function buildGuidedLessonApostilaPdfDefinition(lessonId, { generatedAt = new Date() } = {}) {
  const course = getGuidedLessonCourse(lessonId);
  if (!course) {
    throw new Error(`Aula sem apostila estruturada: ${lessonId}`);
  }

  return {
    filename: `${lessonId}-apostila.pdf`,
    title: course.titulo,
    subtitle: course.subtitulo,
    metadata: [
      { label: 'Curso', value: 'Simulador COMEX' },
      { label: 'Tipo', value: 'Apostila de aula operacional' },
      { label: 'Gerado em', value: generatedAt.toLocaleString('pt-BR') },
    ],
    sections: [
      {
        title: 'Objetivo da aula',
        text: course.objetivo,
      },
      ...course.secoes.map(secao => ({
        title: secao.titulo,
        text: secao.paragrafos.join(' '),
      })),
      {
        title: 'Entregavel profissional',
        text: course.entregavel,
      },
      {
        title: 'Exercicio pratico',
        text: course.praticas.map(practice => `${practice.titulo}: ${practice.enunciado}`).join(' '),
      },
    ],
    notes: [
      'Use esta apostila como roteiro de estudo antes de submeter sua evidência para avaliação.',
      'O objetivo da aula e transformar leitura em decisao operacional verificavel.',
    ],
  };
}
