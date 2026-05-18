export const ETAPAS_NEGOCIACAO = [
  {
    id: 'preparacao',
    titulo: '1. Preparacao',
    objetivo: 'Definir objetivo, limites, BATNA, WATNA, interesses e criterios objetivos antes da reuniao.',
    entrega: 'Ficha de preparacao com alvo, limite aceitavel e alternativas.',
  },
  {
    id: 'abertura',
    titulo: '2. Abertura',
    objetivo: 'Criar confianca, alinhar agenda, validar autoridade decisoria e confirmar interesses.',
    entrega: 'Agenda com participantes, pauta, tempo e resultados esperados.',
  },
  {
    id: 'exploracao',
    titulo: '3. Exploracao',
    objetivo: 'Fazer perguntas, separar posicoes de interesses e descobrir variaveis de troca.',
    entrega: 'Mapa de interesses, restricoes, riscos e criterios da contraparte.',
  },
  {
    id: 'barganha',
    titulo: '4. Barganha',
    objetivo: 'Trocar concessoes condicionais sem entregar margem, prazo ou risco sem reciprocidade.',
    entrega: 'Tabela de concessoes: custo, valor percebido, condicao e limite.',
  },
  {
    id: 'fechamento',
    titulo: '5. Fechamento',
    objetivo: 'Converter acordo verbal em documento: proforma, PO, contrato, L/C ou ata comercial.',
    entrega: 'Resumo do acordo com preco, Incoterm, pagamento, prazo, qualidade e proximos passos.',
  },
];

export const TATICAS_NEGOCIACAO = [
  {
    id: 'ancora',
    titulo: 'Ancora inicial',
    tipo: 'competitiva',
    usoEtico: 'Use como proposta fundamentada em custo, mercado ou valor, nao como blefe grosseiro.',
    risco: 'Ancora agressiva demais pode quebrar confianca ou travar a ZOPA.',
  },
  {
    id: 'concessao-condicional',
    titulo: 'Concessao condicional',
    tipo: 'profissional',
    usoEtico: 'Conceda apenas com condicao: se eu ajustar prazo, voce ajusta volume, pagamento ou Incoterm.',
    risco: 'Concessao sem contrapartida vira novo piso da negociacao.',
  },
  {
    id: 'criterio-objetivo',
    titulo: 'Criterio objetivo',
    tipo: 'integrativa',
    usoEtico: 'Use cotacao, frete, taxa, lead time, NCM, qualidade ou benchmark para tirar a discussao do achismo.',
    risco: 'Criterio mal escolhido pode favorecer so um lado e parecer manipulado.',
  },
  {
    id: 'pacote',
    titulo: 'Pacote de variaveis',
    tipo: 'integrativa',
    usoEtico: 'Negocie preco junto com prazo, volume, pagamento, Incoterm, amostra e exclusividade.',
    risco: 'Pacote confuso dificulta comparacao e pode esconder risco documental.',
  },
  {
    id: 'pausa',
    titulo: 'Pausa estrategica',
    tipo: 'controle',
    usoEtico: 'Use para consultar dados, evitar resposta emocional e validar autoridade interna.',
    risco: 'Pausas excessivas passam inseguranca ou falta de mandato.',
  },
];

export const PERFIS_CULTURAIS = [
  {
    id: 'eua',
    regiao: 'Estados Unidos',
    estilo: 'direto, orientado a resultado, agenda objetiva e velocidade decisoria',
    adaptar: ['ir direto ao valor', 'mostrar numeros', 'confirmar responsabilidades', 'registrar tudo por escrito'],
    cuidado: 'Nao confundir informalidade com falta de rigor contratual.',
  },
  {
    id: 'china',
    regiao: 'China',
    estilo: 'relacional, hierarquico, paciente e sensivel a confianca e reputacao',
    adaptar: ['investir em relacionamento', 'respeitar hierarquia', 'evitar constrangimento publico', 'proteger marca e PI'],
    cuidado: 'Pressa excessiva pode parecer falta de seriedade ou respeito.',
  },
  {
    id: 'japao',
    regiao: 'Japao',
    estilo: 'preparacao profunda, consenso interno, alta formalidade e aversao a improviso',
    adaptar: ['enviar material antes', 'ser preciso', 'evitar pressao publica', 'documentar qualidade e prazos'],
    cuidado: 'Silencio pode ser reflexao, nao necessariamente negativa.',
  },
  {
    id: 'oriente-medio',
    regiao: 'Oriente Medio',
    estilo: 'relacional, hospitalidade, hierarquia e negociacao por etapas',
    adaptar: ['dedicar tempo a confianca', 'entender autoridade real', 'respeitar protocolo', 'confirmar requisitos culturais'],
    cuidado: 'Entrar direto no preco pode reduzir confianca inicial.',
  },
  {
    id: 'europa',
    regiao: 'Europa',
    estilo: 'criterio tecnico, previsibilidade, compliance e consistencia documental',
    adaptar: ['mostrar conformidade', 'preparar certificacoes', 'ser pontual', 'argumentar com dados'],
    cuidado: 'Promessa comercial sem lastro documental tende a gerar resistencia.',
  },
  {
    id: 'america-latina',
    regiao: 'America Latina',
    estilo: 'relacional, flexivel, proximidade cultural e decisao influenciada por confianca',
    adaptar: ['criar rapport', 'confirmar detalhes por escrito', 'acompanhar follow-up', 'combinar flexibilidade com controle'],
    cuidado: 'Excesso de informalidade pode criar ambiguidade operacional.',
  },
];

export const VARIAVEIS_CONCESSAO = [
  'preco',
  'volume minimo',
  'prazo de entrega',
  'Incoterm',
  'condicao de pagamento',
  'amostra',
  'embalagem',
  'exclusividade',
  'garantia',
  'certificacao',
  'frete',
  'seguro',
];

export const CHECKLIST_FECHAMENTO = [
  'Partes, poderes e autoridade decisoria confirmados.',
  'Produto, especificacao, qualidade, embalagem e NCM alinhados.',
  'Preco, moeda, Incoterm e local critico definidos.',
  'Pagamento, prazo, documentos e banco envolvidos definidos.',
  'Responsabilidades por licencas, certificados, frete e seguro registradas.',
  'Riscos de atraso, forca maior, penalidades e garantias tratados.',
  'Proximos passos convertidos em Proforma, PO, L/C, contrato ou ata.',
];

export const FONTES_NEGOCIACAO = [
  'FISHER, Roger; URY, William; PATTON, Bruce. Como Chegar ao Sim.',
  'URY, William. Supere o Nao.',
  'MALHOTRA, Deepak. Negotiating the Impossible.',
  'BAZERMAN, Max; NEALE, Margaret. Negotiating Rationally.',
];
