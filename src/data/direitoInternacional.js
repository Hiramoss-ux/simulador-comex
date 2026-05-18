export const FONTES_DIREITO_COMEX = [
  {
    id: 'cisg',
    titulo: 'CISG - Compra e venda internacional de mercadorias',
    uso: 'Regime uniforme para contratos internacionais de venda de mercadorias entre empresas.',
    pergunta: 'As partes estao em paises contratantes ou escolheram lei que leve a CISG?',
    risco: 'Ignorar a CISG pode gerar surpresa sobre formacao do contrato, entrega, remedios e inadimplemento.',
    fonte: 'UNCITRAL / Decreto 8.327/2014',
  },
  {
    id: 'lei-aplicavel',
    titulo: 'Lei aplicavel',
    uso: 'Define qual ordenamento juridico rege interpretacao, validade material e efeitos do contrato.',
    pergunta: 'O contrato escolhe lei aplicavel de forma expressa e coerente com a operacao?',
    risco: 'Ausencia de escolha pode gerar conflito de leis e custo de disputa.',
    fonte: 'Direito internacional privado / autonomia contratual',
  },
  {
    id: 'foro',
    titulo: 'Foro ou jurisdicao',
    uso: 'Define onde eventual processo judicial sera discutido, salvo arbitragem ou mecanismos escalonados.',
    pergunta: 'O foro escolhido e pratico, neutro e executavel contra a contraparte?',
    risco: 'Foro ruim pode tornar uma vitoria inutil ou excessivamente cara.',
    fonte: 'Clausulas de resolucao de disputas',
  },
  {
    id: 'arbitragem',
    titulo: 'Arbitragem comercial',
    uso: 'Submete disputas patrimoniais disponiveis a arbitros, com clausula compromissoria ou compromisso arbitral.',
    pergunta: 'A clausula define instituicao, sede, idioma, numero de arbitros e lei aplicavel?',
    risco: 'Clausula patologica pode gerar disputa sobre a propria forma de resolver a disputa.',
    fonte: 'Lei 9.307/1996',
  },
  {
    id: 'incoterms',
    titulo: 'Incoterms 2020',
    uso: 'Distribui custos, riscos e responsabilidades logisticas entre vendedor e comprador.',
    pergunta: 'O contrato usa termo, local nomeado e versao correta: Incoterms 2020?',
    risco: 'Incoterm mal escrito cria conflito sobre frete, seguro, desembaraco e transferencia de risco.',
    fonte: 'ICC Incoterms 2020',
  },
  {
    id: 'compliance',
    titulo: 'Compliance, PI e terceiros',
    uso: 'Controla riscos de anticorrupcao, sancoes, marcas, patentes, distribuidores, agentes e uso de dados.',
    pergunta: 'A contraparte e terceiros foram avaliados antes de exclusividade, pagamento ou transferencia de marca?',
    risco: 'Terceiro inadequado pode gerar risco reputacional, contratual, aduaneiro e regulatorio.',
    fonte: 'TRIPS / boas praticas de due diligence',
  },
];

export const CLAUSULAS_ESSENCIAIS = [
  {
    id: 'partes',
    titulo: 'Partes e poderes',
    objetivo: 'Identificar corretamente contratantes, representantes, poderes e dados societarios.',
    perguntas: ['Quem assina tem poderes?', 'Ha matriz, filial, trading, agente ou distribuidor?'],
  },
  {
    id: 'objeto',
    titulo: 'Objeto, especificacao e qualidade',
    objetivo: 'Descrever mercadoria, NCM, padrao, embalagem, rotulagem, quantidade e tolerancias.',
    perguntas: ['A descricao evita ambiguidade?', 'Existe padrao tecnico, amostra ou certificado?'],
  },
  {
    id: 'preco',
    titulo: 'Preco, moeda e reajuste',
    objetivo: 'Definir preco, moeda, validade, reajuste, tributos, despesas e composicao do custo.',
    perguntas: ['O preco conversa com Incoterm?', 'Existe gatilho cambial ou tarifario?'],
  },
  {
    id: 'entrega',
    titulo: 'Entrega, Incoterm e risco',
    objetivo: 'Fixar Incoterm completo, local nomeado, prazo, frete, seguro e transferencia de risco.',
    perguntas: ['O termo esta escrito com local e versao?', 'Quem desembaraca e quem contrata seguro?'],
  },
  {
    id: 'pagamento',
    titulo: 'Pagamento e documentos',
    objetivo: 'Regular prazo, banco, L/C, cobranca, antecipacao, documentos e discrepancias.',
    perguntas: ['Pagamento depende de quais documentos?', 'Quem suporta discrepancias ou atraso bancario?'],
  },
  {
    id: 'inadimplemento',
    titulo: 'Inadimplemento, garantias e remedios',
    objetivo: 'Prever atraso, defeito, recusa, substituicao, desconto, indenizacao e limites de responsabilidade.',
    perguntas: ['Qual remedio se houver atraso?', 'Ha limite de responsabilidade ou garantia?'],
  },
  {
    id: 'forca-maior',
    titulo: 'Forca maior e hardship',
    objetivo: 'Tratar eventos imprevisiveis, mudanca extrema de custo e renegociacao.',
    perguntas: ['Tarifa nova, guerra, greve ou restricao logistica entram?', 'Ha dever de mitigar e notificar?'],
  },
  {
    id: 'disputas',
    titulo: 'Lei, foro e arbitragem',
    objetivo: 'Definir mecanismo de solucao de controversias, sede, idioma, instituicao, arbitros e lei aplicavel.',
    perguntas: ['A clausula e executavel?', 'Faz sentido mediar antes de arbitrar?'],
  },
  {
    id: 'compliance',
    titulo: 'Compliance, PI e confidencialidade',
    objetivo: 'Controlar anticorrupcao, sancoes, uso de marca, segredos, dados e auditoria de terceiros.',
    perguntas: ['Ha distribuidor ou agente?', 'Marca, patente ou know-how estao protegidos no destino?'],
  },
];

export const MODELOS_DISPUTA = [
  {
    id: 'negociacao-mediacao',
    titulo: 'Escalonada: negociacao -> mediacao -> arbitragem',
    quandoUsar: 'Relacao de longo prazo, distribuidor estrategico, joint venture ou contrato recorrente.',
    vantagem: 'Preserva relacao e cria etapas antes do litigo formal.',
    cuidado: 'Prazos de escalonamento precisam ser claros para nao atrasar tutela urgente.',
  },
  {
    id: 'arbitragem-institucional',
    titulo: 'Arbitragem institucional',
    quandoUsar: 'Contrato de maior valor, partes de paises diferentes e necessidade de neutralidade.',
    vantagem: 'Procedimento administrado, regras conhecidas e melhor previsibilidade.',
    cuidado: 'Custo pode ser alto; sede, idioma, arbitros e lei precisam estar bem definidos.',
  },
  {
    id: 'foro-estatal',
    titulo: 'Foro estatal',
    quandoUsar: 'Contrato simples, baixo valor, contraparte local ou necessidade de medida judicial especifica.',
    vantagem: 'Pode ser mais barato e direto em operacoes domesticas ou de baixa complexidade.',
    cuidado: 'Execucao internacional de sentenca pode ser mais dificil que sentenca arbitral.',
  },
];

export const MATRIZ_RISCOS_JURIDICOS = [
  {
    id: 'cisg-nao-mapeada',
    risco: 'CISG aplicavel sem consciencia das partes',
    controle: 'Clausula expressa sobre aplicacao ou exclusao da CISG, revisada com advogado.',
    area: 'contrato',
  },
  {
    id: 'incoterm-incompleto',
    risco: 'Incoterm sem local nomeado ou versao',
    controle: 'Escrever, por exemplo, FOB Santos, Brasil, Incoterms 2020.',
    area: 'logistica',
  },
  {
    id: 'pagamento-documentos',
    risco: 'Pagamento desconectado de documentos, prazo ou banco',
    controle: 'Anexar lista documental e alinhar L/C, PO, invoice, packing list e certificado.',
    area: 'financeiro',
  },
  {
    id: 'clausula-patologica',
    risco: 'Clausula arbitral incompleta ou contraditoria',
    controle: 'Definir instituicao, sede, idioma, numero de arbitros e lei aplicavel.',
    area: 'disputas',
  },
  {
    id: 'terceiro',
    risco: 'Agente, distribuidor ou intermediario sem due diligence',
    controle: 'KYC, anticorrupcao, sancoes, reputacao, poderes e contrato com auditoria.',
    area: 'compliance',
  },
  {
    id: 'pi',
    risco: 'Marca, patente, desenho ou know-how exposto no exterior',
    controle: 'Registro, licenca, confidencialidade, limites de uso e regras de pos-termino.',
    area: 'propriedade intelectual',
  },
];

export const FONTES_DIREITO_INTERNACIONAL = [
  {
    label: 'Planalto - Lei 9.307/1996, Lei de Arbitragem',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/l9307.htm',
  },
  {
    label: 'Planalto - Decreto 8.327/2014, CISG no Brasil',
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/decreto/D8327.htm',
  },
  {
    label: 'UNCITRAL - CISG',
    url: 'https://uncitral.un.org/en/texts/salegoods/conventions/sale_of_goods/cisg',
  },
  {
    label: 'ICC - Incoterms 2020',
    url: 'https://iccwbo.org/business-solutions/incoterms-rules/incoterms-2020/',
  },
];
